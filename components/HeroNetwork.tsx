"use client";

import { useEffect, useRef } from "react";
import { glyphRects } from "@/lib/glyphRects";

/**
 * Hero background: a drifting service mesh drawn on a 2D canvas.
 *
 * - Nodes drift and link to nearby nodes.
 * - "Requests" (bright packets) hop from node to node along the links.
 * - The cursor joins the mesh as a node: it links to its neighbours, nudges
 *   them aside, and sends its own requests into the network.
 * - A click or tap sends a pulse that pushes nodes outward and fans out a
 *   burst of requests.
 * - Scrolling drops the mesh: nodes swell into beads, fall, bounce off the name
 *   and buttons, and pile up on the hero floor. Back at the top it re-forms.
 *
 * Listens on the parent element, so content layered above the canvas does not
 * block the interaction. Pauses when off screen or when the tab is hidden, and
 * renders a single still frame under prefers-reduced-motion.
 */

interface MeshNode {
  x: number;
  y: number;
  vx: number; // constant drift
  vy: number;
  px: number; // impulse from cursor and pulses, decays
  py: number;
  z: number; // depth, 0.35 (far) to 1 (near)
  tint: number; // 0 = periwinkle, 1 = orchid
  flash: number; // 1 right after a request lands, decays to 0
  dx: number; // drawn position (after parallax)
  dy: number;
  hx: number; // where it was when the mesh dropped
  hy: number;
}

interface Packet {
  from: number; // node index, or CURSOR
  to: number;
  t: number; // 0..1 along the link
  speed: number;
  hops: number;
}

interface Pulse {
  x: number;
  y: number;
  r: number;
  life: number; // 1..0
}

const CURSOR = -1;
const COLOR_A = [102, 126, 234]; // #667eea
const COLOR_B = [240, 147, 251]; // #f093fb

function mix(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function nodeColor(tint: number, flash: number, alpha: number) {
  const r = mix(mix(COLOR_A[0], COLOR_B[0], tint), 255, flash);
  const g = mix(mix(COLOR_A[1], COLOR_B[1], tint), 255, flash);
  const b = mix(mix(COLOR_A[2], COLOR_B[2], tint), 255, flash);
  return `rgba(${r | 0},${g | 0},${b | 0},${alpha})`;
}

export default function HeroNetwork({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let width = 0;
    let height = 0;
    let linkDist = 150;
    const nodes: MeshNode[] = [];
    let neighbors: number[][] = [];
    let packets: Packet[] = [];
    let pulses: Pulse[] = [];

    const pointer = { x: 0, y: 0, sx: 0, sy: 0, active: false, strength: 0 };
    let cursorEmitTimer = 0;
    let frame = 0;
    let last = 0;
    let fade = 0;
    let onScreen = true;

    const makeNode = (): MeshNode => {
      const z = 0.35 + Math.random() * 0.65;
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.08 + Math.random() * 0.22) * z;
      const x = Math.random() * width;
      const y = Math.random() * height;
      return {
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        px: 0,
        py: 0,
        z,
        tint: Math.min(1, Math.max(0, x / (width || 1) + (Math.random() - 0.5) * 0.5)),
        flash: 0,
        dx: x,
        dy: y,
        hx: x,
        hy: y,
      };
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const prevW = width;
      const prevH = height;
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      linkDist = width < 640 ? 115 : 150;
      const target = Math.round(
        Math.min(130, Math.max(34, (width * height) / 11000))
      );

      if (prevW && prevH) {
        for (const n of nodes) {
          n.x *= width / prevW;
          n.y *= height / prevH;
          n.hx *= width / prevW;
          n.hy *= height / prevH;
        }
      }
      if (nodes.length > target) {
        nodes.length = target;
        packets = [];
      }
      while (nodes.length < target) nodes.push(makeNode());
      neighbors = nodes.map(() => []);

      if (dropped) measureObstacles();
      if (reducedMotion.matches) drawStill();
    };

    const spawnPacket = (from: number, hops: number, avoid = -2) => {
      const options = from === CURSOR ? cursorLinks : neighbors[from];
      if (!options || options.length === 0) return;
      let to = options[(Math.random() * options.length) | 0];
      if (to === avoid && options.length > 1) {
        to = options[(options.indexOf(to) + 1) % options.length];
      }
      packets.push({
        from,
        to,
        t: 0,
        speed: 0.012 + Math.random() * 0.012,
        hops,
      });
    };

    let cursorLinks: number[] = [];

    // Once the page scrolls the mesh loses its grip: nodes swell into beads,
    // fall, bounce off the name and settle on the hero floor. Back at the top
    // they float home and link up again.
    let dropped = false;
    // A flag, not reducedMotion.matches: polling that every frame makes Chrome
    // skip its change event.
    let still = reducedMotion.matches;
    let bead = 0; // 0 = mesh node, 1 = bead
    let returning = 0;
    let obstacles: { l: number; t: number; r: number; b: number }[] = [];
    const beadRadius = (n: MeshNode) => 4 + n.z * (width < 640 ? 6 : 10);

    const measureObstacles = () => {
      const top = host.getBoundingClientRect().top + window.scrollY;
      const name = host.querySelector("h1");
      obstacles = (name ? glyphRects(name) : []).map((b) => ({ l: b.left, t: b.top - top, r: b.right, b: b.bottom - top }));
      for (const el of host.querySelectorAll("a")) {
        const b = el.getBoundingClientRect();
        const t = b.top + window.scrollY - top;
        obstacles.push({ l: b.left, t, r: b.right, b: t + b.height });
      }
    };

    const setDropped = (next: boolean) => {
      dropped = next;
      if (!next) {
        returning = 1;
        return;
      }
      measureObstacles();
      for (const n of nodes) {
        if (!returning) {
          n.hx = n.x;
          n.hy = n.y;
        }
        n.px = (Math.random() - 0.5) * 3;
        n.py = Math.random() * 1.5;
      }
      returning = 0;
    };

    const fall = (s: number) => {
      for (const n of nodes) {
        const r = beadRadius(n) * bead;
        n.py += 0.42 * s;
        n.x += n.px * s;
        n.y += n.py * s;
        for (const b of obstacles) {
          const cx = Math.max(b.l, Math.min(n.x, b.r));
          const cy = Math.max(b.t, Math.min(n.y, b.b));
          let ox = n.x - cx;
          let oy = n.y - cy;
          const d = Math.hypot(ox, oy);
          if (d >= r) continue;
          if (d < 0.01) continue; // started inside a letter: let it fall through
          ox /= d;
          oy /= d;
          n.x = cx + ox * r;
          n.y = cy + oy * r;
          const into = n.px * ox + n.py * oy;
          if (into < 0) {
            n.px -= ox * into * 1.45;
            n.py -= oy * into * 1.45;
            n.px = n.px * 0.97;
            if (into < -3) n.flash = 1;
          }
        }
        if (n.x < r) { n.x = r; n.px = Math.abs(n.px) * 0.5; }
        else if (n.x > width - r) { n.x = width - r; n.px = -Math.abs(n.px) * 0.5; }
        if (n.y > height - r) {
          n.y = height - r;
          if (n.py > 3) n.flash = 1;
          n.py *= -0.42;
          n.px *= 0.95;
        }
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const min = (beadRadius(a) + beadRadius(b)) * bead;
          const ox = b.x - a.x;
          const oy = b.y - a.y;
          const d = Math.hypot(ox, oy);
          if (d >= min || d < 0.01) continue;
          const nx = ox / d;
          const ny = oy / d;
          const push = (min - d) / 2;
          a.x -= nx * push; a.y -= ny * push;
          b.x += nx * push; b.y += ny * push;
          const rel = (b.px - a.px) * nx + (b.py - a.py) * ny;
          if (rel < 0) {
            a.px += nx * rel * 0.65; a.py += ny * rel * 0.65;
            b.px -= nx * rel * 0.65; b.py -= ny * rel * 0.65;
          }
        }
      }
    };

    const step = (s: number) => {
      // Ease the pointer so the cursor node glides instead of snapping.
      pointer.sx += (pointer.x - pointer.sx) * Math.min(1, 0.18 * s);
      pointer.sy += (pointer.y - pointer.sy) * Math.min(1, 0.18 * s);
      pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * Math.min(1, 0.08 * s);

      const parallaxX = (pointer.sx - width / 2) * pointer.strength;
      const parallaxY = (pointer.sy - height / 2) * pointer.strength;

      if (!still && window.scrollY > 24 !== dropped) setDropped(!dropped);
      bead += ((dropped ? 1 : 0) - bead) * Math.min(1, 0.09 * s);
      if (dropped) for (let i = 0; i < 2; i++) fall(s / 2);
      if (returning) returning = Math.max(0, returning - s / 90);

      for (const n of nodes) {
        if (!dropped) {
          n.x += (n.vx + n.px) * s;
          n.y += (n.vy + n.py) * s;
          const decay = Math.pow(0.92, s);
          n.px *= decay;
          n.py *= decay;
        }
        if (returning) {
          n.x += (n.hx - n.x) * 0.06 * s;
          n.y += (n.hy - n.y) * 0.06 * s;
        }
        n.flash *= Math.pow(0.94, s);

        if (n.x < 0) { n.x = 0; n.vx = Math.abs(n.vx); }
        else if (n.x > width) { n.x = width; n.vx = -Math.abs(n.vx); }
        if (n.y < 0) { n.y = 0; n.vy = Math.abs(n.vy); }
        else if (n.y > height) { n.y = height; n.vy = -Math.abs(n.vy); }

        // Near nodes shift more than far ones as the cursor moves.
        const depth = (n.z - 0.6) * 0.045 * (1 - bead);
        n.dx = n.x - parallaxX * depth;
        n.dy = n.y - parallaxY * depth;

        // The cursor nudges close neighbours aside.
        if (pointer.strength > 0.01) {
          const ox = n.dx - pointer.sx;
          const oy = n.dy - pointer.sy;
          const d2 = ox * ox + oy * oy;
          const reach = 130;
          if (d2 < reach * reach && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const push = (1 - d / reach) * 0.22 * pointer.strength * s;
            n.px += (ox / d) * push;
            n.py += (oy / d) * push;
          }
        }
      }

      for (const pulse of pulses) {
        const prev = pulse.r;
        pulse.r += 7 * s;
        pulse.life -= 0.012 * s;
        for (const n of nodes) {
          const ox = n.dx - pulse.x;
          const oy = n.dy - pulse.y;
          const d = Math.sqrt(ox * ox + oy * oy);
          // The ring front just crossed this node.
          if (d > prev && d <= pulse.r && d > 0.01) {
            const kick = 2.6 * pulse.life * n.z;
            n.px += (ox / d) * kick;
            n.py += (oy / d) * kick;
            n.flash = Math.max(n.flash, pulse.life);
          }
        }
      }
      pulses = pulses.filter((p) => p.life > 0);

      // Rebuild adjacency for this frame.
      for (const list of neighbors) list.length = 0;
      const max2 = linkDist * linkDist;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const ox = a.dx - b.dx;
          const oy = a.dy - b.dy;
          if (ox * ox + oy * oy < max2) {
            neighbors[i].push(j);
            neighbors[j].push(i);
          }
        }
      }

      cursorLinks = [];
      if (pointer.strength > 0.3) {
        const reach = linkDist * 1.45;
        for (let i = 0; i < nodes.length; i++) {
          const ox = nodes[i].dx - pointer.sx;
          const oy = nodes[i].dy - pointer.sy;
          if (ox * ox + oy * oy < reach * reach) cursorLinks.push(i);
        }
        cursorEmitTimer -= s;
        if (cursorEmitTimer <= 0 && cursorLinks.length > 0) {
          spawnPacket(CURSOR, 3 + ((Math.random() * 3) | 0));
          cursorEmitTimer = 14 + Math.random() * 12;
        }
      }

      // Move requests along their links; forward them when they land.
      const landed: Packet[] = [];
      packets = packets.filter((p) => {
        p.t += p.speed * s;
        if (p.t < 1) {
          // Drop a request whose link has stretched too far to draw.
          if (p.from === CURSOR) return pointer.strength > 0.3;
          return neighbors[p.from].includes(p.to);
        }
        landed.push(p);
        return false;
      });
      for (const p of landed) {
        nodes[p.to].flash = 1;
        if (p.hops > 0) spawnPacket(p.to, p.hops - 1, p.from);
      }

      // Keep a steady trickle of background traffic.
      const ambient = Math.max(3, Math.round(nodes.length / 9));
      if (packets.length < ambient && Math.random() < 0.08 * s) {
        spawnPacket((Math.random() * nodes.length) | 0, 2 + ((Math.random() * 4) | 0));
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = fade;

      // Soft light under the cursor.
      if (pointer.strength > 0.01) {
        const glow = ctx.createRadialGradient(
          pointer.sx, pointer.sy, 0,
          pointer.sx, pointer.sy, 280
        );
        glow.addColorStop(0, `rgba(132,104,236,${0.22 * pointer.strength})`);
        glow.addColorStop(1, "rgba(132,104,236,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(pointer.sx - 280, pointer.sy - 280, 560, 560);
      }

      // Links between nodes.
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (const j of neighbors[i]) {
          if (j < i) continue;
          const b = nodes[j];
          const d = Math.hypot(a.dx - b.dx, a.dy - b.dy);
          const lit = Math.max(a.flash, b.flash);
          const alpha = (1 - d / linkDist) * (0.3 + lit * 0.45) * Math.min(a.z, b.z) * (1 - bead * 0.75);
          ctx.strokeStyle = nodeColor((a.tint + b.tint) / 2, lit * 0.6, alpha);
          ctx.beginPath();
          ctx.moveTo(a.dx, a.dy);
          ctx.lineTo(b.dx, b.dy);
          ctx.stroke();
        }
      }

      // Links from the cursor node.
      if (cursorLinks.length > 0) {
        const reach = linkDist * 1.45;
        for (const i of cursorLinks) {
          const n = nodes[i];
          const d = Math.hypot(n.dx - pointer.sx, n.dy - pointer.sy);
          const alpha = (1 - d / reach) * 0.55 * pointer.strength;
          ctx.strokeStyle = `rgba(214,200,255,${alpha})`;
          ctx.beginPath();
          ctx.moveTo(pointer.sx, pointer.sy);
          ctx.lineTo(n.dx, n.dy);
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(255,255,255,${0.9 * pointer.strength})`;
        ctx.beginPath();
        ctx.arc(pointer.sx, pointer.sy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pulse rings.
      for (const pulse of pulses) {
        ctx.strokeStyle = `rgba(240,147,251,${pulse.life * 0.5})`;
        ctx.lineWidth = 1 + pulse.life * 1.5;
        ctx.beginPath();
        ctx.arc(pulse.x, pulse.y, pulse.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.lineWidth = 1;

      // Nodes.
      for (const n of nodes) {
        const radius = mix(1 + n.z * 1.7 + n.flash * 1.6, beadRadius(n), bead);
        if (n.flash > 0.05) {
          ctx.fillStyle = nodeColor(n.tint, 0.3, n.flash * 0.22);
          ctx.beginPath();
          ctx.arc(n.dx, n.dy, radius + 7 * n.flash, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = nodeColor(n.tint, n.flash, 0.3 + n.z * 0.65);
        ctx.beginPath();
        ctx.arc(n.dx, n.dy, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Requests in flight.
      for (const p of packets) {
        const to = nodes[p.to];
        const fx = p.from === CURSOR ? pointer.sx : nodes[p.from].dx;
        const fy = p.from === CURSOR ? pointer.sy : nodes[p.from].dy;
        const x = mix(fx, to.dx, p.t);
        const y = mix(fy, to.dy, p.t);
        ctx.fillStyle = "rgba(240,147,251,0.25)";
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.95)";
        ctx.beginPath();
        ctx.arc(x, y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    };

    const drawStill = () => {
      fade = 1;
      packets = [];
      pulses = [];
      step(1);
      // Place a few requests mid-flight so the still frame reads as a network.
      for (let i = 0; i < nodes.length; i += 9) spawnPacket(i, 0);
      for (const p of packets) p.t = 0.2 + Math.random() * 0.6;
      draw();
    };

    const tick = (now: number) => {
      const dt = Math.min(34, now - (last || now));
      last = now;
      fade = Math.min(1, fade + dt / 1400);
      step(dt / 16.67);
      draw();
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (frame || reducedMotion.matches || !onScreen || document.hidden) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const toLocal = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const { x, y } = toLocal(e);
      pointer.x = x;
      pointer.y = y;
      if (!pointer.active) {
        // Start the glide from where the cursor entered, not from a stale spot.
        if (pointer.strength < 0.05) {
          pointer.sx = x;
          pointer.sy = y;
        }
        pointer.active = true;
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion.matches) return;
      const { x, y } = toLocal(e);
      pulses.push({ x, y, r: 0, life: 1 });
      if (pulses.length > 4) pulses.shift();

      // Fan a burst of requests out from the nodes closest to the click.
      const nearest = nodes
        .map((n, i) => ({ i, d: Math.hypot(n.dx - x, n.dy - y) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, 5);
      for (const { i } of nearest) {
        nodes[i].flash = 1;
        spawnPacket(i, 4);
      }
    };

    const onMotionChange = () => {
      stop();
      still = reducedMotion.matches;
      if (still) {
        if (dropped) for (const n of nodes) { n.x = n.hx; n.y = n.hy; }
        dropped = false;
        bead = returning = 0;
        drawStill();
      } else start();
    };

    const onVisibility = () => (document.hidden ? stop() : start());

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    const viewObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) start();
      else stop();
    });
    viewObserver.observe(host);

    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerleave", onPointerLeave);
    host.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", onMotionChange);

    resize();
    start();

    // The name rises into place on load; measure again once it has landed.
    let disposed = false;
    const intro = host.getAnimations({ subtree: true }).map((a) => a.finished);
    Promise.allSettled([document.fonts.ready, ...intro]).then(() => {
      if (!disposed && dropped) measureObstacles();
    });

    return () => {
      disposed = true;
      stop();
      resizeObserver.disconnect();
      viewObserver.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      host.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
