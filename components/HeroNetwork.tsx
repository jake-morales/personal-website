"use client";

import { useEffect, useRef } from "react";

/**
 * Hero background: a drifting service mesh drawn on a 2D canvas.
 *
 * - Nodes drift and link to nearby nodes.
 * - "Requests" (bright packets) hop from node to node along the links.
 * - The cursor joins the mesh as a node: it links to its neighbours, nudges
 *   them aside, and sends its own requests into the network.
 * - A click or tap sends a pulse that pushes nodes outward and fans out a
 *   burst of requests.
 * - Scrolling drops the mesh: nodes swell into beads, fall out of the hero and
 *   pile up on the first work experience card. Further down they let go again,
 *   bounce off the cards in between and land on the projects. Back at the top
 *   they float home and the mesh re-forms.
 *
 * Beads are drawn here while inside the hero (behind the copy) and on a second
 * canvas, which follows the viewport, once they are below it.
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
  bounced: number; // bit per ledge this bead has already bounced off
}

interface Box {
  l: number;
  t: number;
  r: number;
  b: number;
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
        bounced: 0,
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
          if (!stage) n.y *= height / prevH;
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

    // Where the beads are headed. All positions are relative to the hero's top
    // left corner, so y > height is further down the page.
    // 0: mesh in the hero, 1: work experience, 2: projects.
    let stage: 0 | 1 | 2 = 0;
    let bead = 0; // 0 = mesh node, 1 = bead
    let returning = 0;
    let heroTop = 0;
    let floor = 0;
    let awakeUntil = 0;
    // A flag, not reducedMotion.matches: polling that every frame makes Chrome
    // skip its change event.
    let still = reducedMotion.matches;
    let solids: Box[] = []; // beads rest on these
    let ledges: Box[] = []; // beads bounce off these once, then fall past
    let shelf: Box | null = null; // the first work experience card
    let target: Box | null = null; // the first project card
    let landing = 0; // where the floor stops for this stage
    let releaseAt = Infinity; // viewport bottom at which stage 2 begins
    const beadRadius = (n: MeshNode) => 4 + n.z * (width < 640 ? 6 : 10);
    const viewTop = () => window.scrollY - heroTop;

    const measure = () => {
      const origin = host.getBoundingClientRect();
      heroTop = origin.top + window.scrollY;
      const box = (el: Element | Range): Box => {
        const b = el.getBoundingClientRect();
        return { l: b.left - origin.left, t: b.top - origin.top, r: b.right - origin.left, b: b.bottom - origin.top };
      };
      const headingBox = (section: Element): Box[] => {
        const h = section.querySelector("h2");
        if (!h) return [];
        const text = document.createRange();
        text.selectNodeContents(h);
        return [box(text)];
      };
      // Each section is a heading followed by a list of cards.
      const cards = (section: Element | null) =>
        [...(section?.querySelector("h2")?.nextElementSibling?.children ?? [])].map(box);

      const experience = document.getElementById("experience");
      const education = document.getElementById("education");
      const projects = document.getElementById("projects");
      shelf = cards(experience)[0] ?? null;
      ledges = [...cards(education), ...cards(document.getElementById("certifications"))];
      releaseAt = projects ? box(education ?? projects).t + window.innerHeight * 0.4 : Infinity;

      const previous = landing;
      if (stage === 2 && projects) {
        const projectCards = cards(projects);
        // On phones, close the gap beside the card so beads don't wedge in it.
        for (const c of projectCards) {
          if (c.l < 28) c.l = -60;
          if (c.r > width - 28) c.r = width + 60;
        }
        target = projectCards[0] ?? null;
        solids = [...headingBox(projects), ...projectCards];
        landing = box(projects).b;
      } else {
        solids = experience ? headingBox(experience) : [];
        landing = shelf?.t ?? height;
      }
      return landing - previous;
    };

    const setStage = (next: 0 | 1 | 2) => {
      const from = stage;
      stage = next;
      if (next === 0) {
        returning = 1;
        return;
      }
      measure();
      floor = Math.min(viewTop() + window.innerHeight, landing);
      packets = [];
      for (const n of nodes) {
        if (from === 0 && !returning) {
          n.hx = n.x;
          n.hy = n.y;
        }
        n.bounced = 0;
        n.px = (Math.random() - 0.5) * (next === 2 ? 7 : 3);
        n.py = Math.random() * 1.5;
      }
      returning = 0;
    };

    const fall = (s: number) => {
      for (let k = 0; k < nodes.length; k++) {
        const n = nodes[k];
        const r = beadRadius(n) * bead;
        const wasAbove = n.y + r;
        n.py = Math.min(24, n.py + 0.42 * s);
        n.x += n.px * s;
        n.y += n.py * s;

        if (stage === 2) {
          // About half drift toward the project card; the rest fall freely.
          if (target && k % 2 && n.y + r < target.t - 4) {
            const aim = mix(target.l, target.r, 0.15 + ((k * 0.618) % 1) * 0.7);
            n.px += ((aim - n.x) * 0.0012 - n.px * 0.03) * s;
          }
          for (let i = 0; i < ledges.length; i++) {
            const c = ledges[i];
            if (n.bounced & (1 << i) || n.x < c.l || n.x > c.r) continue;
            if (wasAbove > c.t || n.y + r < c.t) continue;
            n.bounced |= 1 << i;
            n.y = c.t - r;
            n.py = -Math.min(9, n.py * (0.4 + Math.random() * 0.2));
            n.px += (Math.random() - 0.5) * 5;
            n.flash = 1;
          }
        } else if (shelf && n.y > height - 40) {
          // Out of the hero: gather over the card instead of beside it.
          const pull = (n.y > landing - 120 ? 0.9 : 0.3) * s;
          if (n.x < shelf.l + r * 2) n.px += pull;
          else if (n.x > shelf.r - r * 2) n.px -= pull;
        }

        for (const b of solids) {
          const cx = Math.max(b.l, Math.min(n.x, b.r));
          const cy = Math.max(b.t, Math.min(n.y, b.b));
          let ox = n.x - cx;
          let oy = n.y - cy;
          const d = Math.hypot(ox, oy);
          if (d >= r || d < 0.01) continue;
          ox /= d;
          oy /= d;
          n.x = cx + ox * r;
          n.y = cy + oy * r;
          const into = n.px * ox + n.py * oy;
          if (into < 0) {
            n.px -= ox * into * 1.4;
            n.py -= oy * into * 1.4;
            n.px *= 0.95;
            if (into < -3) n.flash = 1;
          }
        }
        if (n.x < r) { n.x = r; n.px = Math.abs(n.px) * 0.5; }
        else if (n.x > width - r) { n.x = width - r; n.px = -Math.abs(n.px) * 0.5; }
        if (n.y > floor - r) {
          n.y = floor - r;
          if (n.py > 3) n.flash = 1;
          n.py *= -0.4;
          n.px *= 0.92;
        }
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const min = (beadRadius(a) + beadRadius(b)) * bead;
          const ox = b.x - a.x;
          const oy = b.y - a.y;
          if (Math.abs(ox) >= min || Math.abs(oy) >= min) continue;
          const d = Math.hypot(ox, oy);
          if (d >= min || d < 0.01) continue;
          const nx = ox / d;
          const ny = oy / d;
          const push = (min - d) / 2;
          a.x -= nx * push; a.y -= ny * push;
          b.x += nx * push; b.y += ny * push;
          const rel = (b.px - a.px) * nx + (b.py - a.py) * ny;
          if (rel < 0) {
            a.px += nx * rel * 0.6; a.py += ny * rel * 0.6;
            b.px -= nx * rel * 0.6; b.py -= ny * rel * 0.6;
          }
        }
      }
    };

    const updateStage = () => {
      const bottom = viewTop() + window.innerHeight;
      if (window.scrollY <= 24) {
        if (stage) setStage(0);
      } else if (!stage) setStage(bottom > releaseAt ? 2 : 1);
      else if (stage === 1 && bottom > releaseAt) setStage(2);
      // The floor rides the bottom of the window until the landing spot comes
      // into view, so beads never drop out of sight.
      if (stage) floor = Math.max(floor, Math.min(bottom, landing));
      // Beads still falling far above a fast scroller catch up, out of sight.
      if (stage === 2) {
        const reach = window.innerHeight * 0.35;
        for (const n of nodes) {
          if (n.py > 2 && n.y < viewTop() - reach) {
            n.y = viewTop() - 20 - Math.random() * reach;
            n.py = Math.max(n.py, 10);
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

      if (!still) updateStage();
      bead += ((stage ? 1 : 0) - bead) * Math.min(1, 0.09 * s);
      if (stage) for (let i = 0; i < 2; i++) fall(s / 2);
      if (returning) returning = Math.max(0, returning - s / 90);

      for (const n of nodes) {
        if (!stage) {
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

        if (!stage) {
          if (n.x < 0) { n.x = 0; n.vx = Math.abs(n.vx); }
          else if (n.x > width) { n.x = width; n.vx = -Math.abs(n.vx); }
          if (n.y < 0) { n.y = 0; n.vy = Math.abs(n.vy); }
          else if (n.y > height) { n.y = height; n.vy = -Math.abs(n.vy); }
        }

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
      if (stage) return; // beads carry no requests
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

    const drawNode = (c: CanvasRenderingContext2D, n: MeshNode) => {
      const radius = mix(1 + n.z * 1.7 + n.flash * 1.6, beadRadius(n), bead);
      if (n.flash > 0.05) {
        c.fillStyle = nodeColor(n.tint, 0.3 * (1 - bead), n.flash * 0.22);
        c.beginPath();
        c.arc(n.dx, n.dy, radius + 7 * n.flash, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = nodeColor(n.tint, n.flash * mix(1, 0.4, bead), mix(0.3 + n.z * 0.65, 1, bead));
      c.beginPath();
      c.arc(n.dx, n.dy, radius, 0, Math.PI * 2);
      c.fill();
    };

    // The canvas for beads below the hero. It is part of the page, not fixed,
    // so resting beads stay glued to the cards while scrolling; it only moves
    // when the window gets close to its edge.
    const overlay = document.createElement("canvas");
    overlay.setAttribute("aria-hidden", "true");
    overlay.style.cssText = "position:absolute;left:0;top:0;z-index:40;pointer-events:none;display:none";
    const octx = overlay.getContext("2d");
    document.body.append(overlay);
    let overlayTop = 0;
    let overlayHeight = 0;

    const drawOverlay = () => {
      if (!octx) return;
      const visible = stage > 0;
      overlay.style.display = visible ? "block" : "none";
      if (!visible) return;
      const vh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pageHeight = document.body.offsetHeight;
      const wanted = Math.min(pageHeight, Math.round(vh * 1.8));
      if (overlay.width !== Math.round(width * dpr) || Math.abs(overlayHeight - wanted) > 160) {
        overlayHeight = wanted;
        overlay.width = Math.round(width * dpr);
        overlay.height = Math.round(wanted * dpr);
        overlay.style.width = `${width}px`;
        overlay.style.height = `${wanted}px`;
        overlayTop = -1e6;
      }
      const y = window.scrollY;
      if (y < overlayTop + vh * 0.1 || y + vh > overlayTop + overlayHeight - vh * 0.1) {
        overlayTop = Math.round(Math.max(0, Math.min(pageHeight - overlayHeight, y - (overlayHeight - vh) / 2)));
        overlay.style.top = `${overlayTop}px`;
      }
      octx.setTransform(1, 0, 0, 1, 0, 0);
      octx.clearRect(0, 0, overlay.width, overlay.height);
      octx.setTransform(dpr, 0, 0, dpr, 0, (heroTop - overlayTop) * dpr);
      // Inside the hero, beads are drawn by the hero canvas, behind the copy.
      octx.save();
      octx.beginPath();
      octx.rect(0, height, width, pageHeight);
      octx.clip();
      for (const n of nodes) if (n.dy + 30 > height) drawNode(octx, n);
      octx.restore();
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
          const alpha = (1 - d / linkDist) * (0.3 + lit * 0.45) * Math.min(a.z, b.z) * (1 - bead);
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

      for (const n of nodes) drawNode(ctx, n);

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
      if (onScreen) draw();
      drawOverlay();
      // Off screen, keep going only until the beads have had time to settle.
      frame = onScreen || now < awakeUntil ? requestAnimationFrame(tick) : 0;
    };

    const start = () => {
      if (frame || still || document.hidden) return;
      if (!onScreen && performance.now() > awakeUntil) return;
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
        if (stage) for (const n of nodes) { n.x = n.hx; n.y = n.hy; }
        stage = 0;
        bead = returning = 0;
        drawOverlay();
        drawStill();
      } else start();
    };

    const onVisibility = () => (document.hidden ? stop() : start());

    const wake = () => {
      awakeUntil = performance.now() + 6000;
      start();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    // The page reflowed: carry the pile along with the card it rests on.
    const pageObserver = new ResizeObserver(() => {
      if (!stage) return;
      const shift = measure();
      floor += shift;
      for (const n of nodes) if (n.y > height) n.y += shift;
      wake();
    });
    pageObserver.observe(document.body);

    const viewObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) start();
      else wake();
    });
    viewObserver.observe(host);

    window.addEventListener("scroll", wake, { passive: true });
    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerleave", onPointerLeave);
    host.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", onMotionChange);

    resize();
    start();

    return () => {
      stop();
      resizeObserver.disconnect();
      viewObserver.disconnect();
      pageObserver.disconnect();
      overlay.remove();
      window.removeEventListener("scroll", wake);
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      host.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
