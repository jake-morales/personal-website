export interface EducationEntry {
  degree: string;
  school: string;
  graduationDate: string;
  gpa: string;
  honors: string;
}

export const education: EducationEntry[] = [
  {
    degree: "B.S. in Computer Science",
    school: "University of California, Riverside",
    graduationDate: "Jun 2018",
    gpa: "3.70",
    honors: "Cum Laude",
  },
];
