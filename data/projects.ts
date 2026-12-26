export type Project = {
  /** Also the shareable link, /projects/<id>, so changing it breaks old links. */
  id: string;
  title: string;
  summary: string;
  tags: string[];
  start?: string;
  /** Leave out for a project that started and finished in the same month. */
  end?: string;
  location?: string;
  github?: string;
  /**
   * Opens on the site in the gate screen. The file goes in public/demos under
   * this exact name; until it is there, the live site leaves the button off.
   */
  demo?: { kind: "video" | "pdf"; file: string };
  image?: string;
};

/** Newest first. The first one is what /projects opens on. */
export const projects: Project[] = [
  {
    id: "fraud-detection",
    title: "Reducing False-Positive Rates in Fraud Detection",
    summary:
      "Technical report on why ML-based fraud models flag so much legitimate activity while missing fraudulent transactions. Reviews 14 academic and industry sources and derives a cost-based alert threshold of 3.8% versus the default 50%.",
    tags: [
      "SMOTE",
      "Under-sampling",
      "Cost-sensitive Learning",
      "Ensemble Methods",
      "Threshold Tuning",
    ],
    start: "May 2026",
    end: "Jul. 2026",
    github: "https://github.com/JummyJoeJackson/technical-report",
    demo: { kind: "pdf", file: "fraud-detection.pdf" },
  },
  {
    id: "midas",
    title: "Midas",
    summary:
      "Real-time AR repair assistant that guides users through step-by-step repairs. Processing only key frames reduced OpenAI and YOLOv11 API calls by 99.2%, with detections returned in ~150ms on average.",
    tags: ["Python", "JavaScript", "Next.js", "FastAPI", "YOLOv11", "OpenCV"],
    start: "Feb. 2026",
    location: "QHacks 2026",
    github: "https://github.com/JummyJoeJackson/Midas",
    demo: { kind: "video", file: "midas.mp4" },
  },
  {
    id: "duolingo-for-asl",
    title: "Duolingo for ASL",
    summary:
      "AI-powered ASL recognition app with a PyTorch model custom-trained on 70,000+ images. Uses MediaPipe hand landmarks to reach 90%+ accuracy on real-time inference, and tracks progress across lessons.",
    tags: ["Python", "PyTorch", "pandas", "OpenCV", "MediaPipe", "SQLAlchemy"],
    start: "Jan. 2026",
    location: "UOttaHacks 2026",
    github: "https://github.com/JummyJoeJackson/sign-cli",
    demo: { kind: "video", file: "duolingo-for-asl.mp4" },
  },
  {
    id: "ai-chess-bot",
    title: "AI Chess Bot",
    summary:
      "Chess engine powered by a PyTorch neural network, achieving ~1600 ELO. A minimax search with pruning improved move search efficiency by 50%, and a training pipeline on Modal reduced training time by 90%.",
    tags: ["Python", "PyTorch", "Modal", "Weights & Biases"],
    start: "Nov. 2025",
    location: "ChessHacks 2025",
    github: "https://github.com/JummyJoeJackson/AI-Chess-Bot",
    demo: { kind: "video", file: "ai-chess-bot.mp4" },
  },
];

export function getProject(id: string): Project | undefined {
  return projects.find((project) => project.id === id);
}
