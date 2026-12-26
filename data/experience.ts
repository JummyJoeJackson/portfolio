export type Experience = {
  id: string;
  role: string;
  company: string;
  location: string;
  start: string;
  end: string;
  bullets: string[];
  link?: string;
};

export const experience: Experience[] = [
  {
    id: "scotiabank",
    role: "Data Scientist Intern",
    company: "Scotiabank",
    location: "Toronto (YYZ)",
    start: "Jan. 2027",
    end: "Apr. 2027",
    bullets: [
      "Incoming Winter 2027",
    ],
    link: "https://www.scotiabank.com/ca/en/personal.html",
  },
  {
    id: "sun-strategy-group",
    role: "Tech Lead",
    company: "Sun Strategy Group",
    location: "Toronto (YYZ)",
    start: "May 2026",
    end: "Present",
    bullets: [
      "Directed a team of 3 across 6 consultations for small and medium-sized businesses (SMBs) across Ontario.",
      "Owned the firm's tech workstream, leading client recommendation calls to diagnose client needs and deliver actionable strategy.",
      "Created and launched sunstrategygroup.ca, drawing more than 200 unique visitors and converting over 5% into clients.",
    ],
    link: "https://www.sunstrategygroup.ca/",
  },
  {
    id: "code-it-hacks",
    role: "Lead Instructor",
    company: "Code-It Hacks (Microsoft & Google Backed)",
    location: "Toronto (YYZ)",
    start: "May 2026",
    end: "Sep. 2026",
    bullets: [
      "Designed and led project-based curriculums spanning Python, ML, CV, and VR development for over 100 students.",
      "Translated advanced technical concepts into age-appropriate, hands-on lessons which gave students exposure to industry tools.",
      "Guided 20+ students through design and iterative problem-solving, increasing prototype development speed by ~30%.",
    ],
    link: "https://www.codeithackskids.com/",
  },
];
