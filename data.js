// All editable portfolio content lives here, separate from markup/behavior.
// Replace placeholder strings with real content whenever you're ready —
// nothing else in the codebase needs to change.

const PORTFOLIO_DATA = {
  personal: {
    birthDate: "2007-11-28",
    favoriteColor: "purple",
    instrument: "harmonium",
  },

  education: [
    {
      institution: "Jaypee Institute of Information Technology, Noida",
      degree: "B.Tech — Mathematics & Computing",
      score: "CGPA: 9.11",
      period: "2025 — 2029",
    },
    {
      institution: "Rahul International School, Mira Road",
      degree: "Senior Secondary (Class XII)",
      score: "84.2%",
      period: "2024 — 2025",
    },
    {
      institution: "Delhi Public School, Indirapuram",
      degree: "Secondary (Class X)",
      score: "96.2%",
      period: "2022 — 2023",
    },
  ],

  techStack: [
    {
      category: "Programming Languages",
      items: [
        { name: "Python", note: "" },
        { name: "C++", note: "" },
        { name: "C", note: "" },
        { name: "Java", note: "" },
        { name: "JavaScript", note: "" },
        { name: "TypeScript", note: "" },
        { name: "GDScript", note: "" },
        { name: "SQL", note: "" },
      ],
    },
    {
      category: "Data & Machine Learning",
      items: [
        { name: "Pandas", note: "" },
        { name: "NumPy", note: "" },
        { name: "scikit-learn", note: "" },
        { name: "PyTorch", note: "" },
        { name: "CNNs (timm)", note: "" },
        { name: "OpenCV", note: "" },
        { name: "Matplotlib", note: "" },
        { name: "Data Cleaning", note: "" },
        { name: "Feature Engineering", note: "" },
      ],
    },
    {
      category: "LLMs & AI Tooling",
      items: [
        { name: "LangChain", note: "" },
        { name: "LangGraph", note: "" },
        { name: "Claude API", note: "" },
        { name: "Ollama", note: "" },
        { name: "LLM APIs & Tool Calling", note: "" },
        { name: "Prompt Engineering", note: "" },
      ],
    },
    {
      category: "Backend & APIs",
      items: [
        { name: "FastAPI", note: "" },
        { name: "SQLAlchemy", note: "" },
        { name: "Node.js", note: "" },
        { name: "Express", note: "" },
        { name: "REST APIs", note: "" },
        { name: "Socket.IO", note: "" },
        { name: "LiveKit", note: "" },
        { name: "Razorpay", note: "" },
      ],
    },
    {
      category: "Databases",
      items: [
        { name: "PostgreSQL (Neon)", note: "" },
        { name: "MySQL", note: "" },
      ],
    },
    {
      category: "Frontend",
      items: [
        { name: "HTML", note: "" },
        { name: "CSS", note: "" },
        { name: "React", note: "" },
        { name: "Tailwind CSS", note: "" },
        { name: "Vite", note: "" },
      ],
    },
    {
      category: "Mobile & Game Development",
      items: [
        { name: "Android", note: "" },
        { name: "Godot 4", note: "" },
        { name: "SFML 3", note: "" },
      ],
    },
    {
      category: "Dev Tools, Testing & Deployment",
      items: [
        { name: "Git", note: "" },
        { name: "GitHub", note: "" },
        { name: "Docker", note: "" },
        { name: "Vercel", note: "" },
        { name: "Render", note: "" },
        { name: "Vitest", note: "" },
        { name: "Playwright", note: "" },
        { name: "CMake", note: "" },
      ],
    },
    {
      category: "Currently Learning",
      items: [
        { name: "TensorFlow", note: "" },
        { name: "Django", note: "" },
        { name: "MongoDB", note: "" },
        { name: "AWS", note: "" },
      ],
    },
    {
      category: "Design",
      items: [
        { name: "Canva", note: "" },
        { name: "Framer", note: "" },
        { name: "Photoshop", note: "" },
      ],
    },
  ],

  projects: [
    {
      name: "SkillSwap",
      description:
        "A live peer-to-peer skill exchange platform: list what you teach and what you want to learn, and SkillSwap ranks people by an explainable compatibility score (skill fit, level, budget, time-zone overlap, language). Full-stack rebuild of my earlier prototype, with a versioned Express REST API on PostgreSQL, real-time chat and presence over Socket.IO, LiveKit video rooms, Razorpay payments with transactional bookings and refunds, email/Google sign-in, an admin panel, a Dockerized backend, and 62 server tests against a real database.",
      tech: ["React", "Node.js", "Express", "REST API", "PostgreSQL (Neon)", "Socket.IO", "Docker", "Render", "LiveKit", "Razorpay"],
      github: "https://github.com/nishik2811-cell/SkillSwap",
      demo: "https://skillswap-eight-chi.vercel.app",
      image: "assets/skillswap-landing.jpg",
    },
    {
      name: "AQI Prediction",
      description:
        "A Random Forest pipeline that predicts Delhi's Air Quality Index from two years of hourly pollutant readings (CO, NO, NO2, SO2, O3, PM2.5, PM10, NH3). Cleans ~19k rows — time-gap filling and interpolation, IQR outlier capping, sensor-freeze and night-time O3 correction — then engineers lag and leak-free rolling features and trains on a chronological split (MAE 15.97, R² 0.983). Results are presented in a data-driven HTML dashboard.",
      tech: ["Python", "Pandas", "NumPy", "scikit-learn", "Matplotlib", "HTML"],
      github: "https://github.com/nishik2811-cell/AQI_Prediction",
      demo: "https://aqiprediction-topaz.vercel.app/",
      image: "assets/aqi-screenshot.png",
    },
    {
      name: "Contagion",
      description:
        "An interactive epidemic simulator built as a team project for Discrete Mathematical Structures. A stochastic SIR model runs on random, small-world and scale-free contact graphs, and vaccination, distancing, isolation and BFS-based contact tracing are tested as graph operations on the same network, with repeated runs, experiment summaries and CSV/PNG export. Engine covered by a Vitest suite.",
      tech: ["React", "TypeScript", "Tailwind CSS", "Graph Theory", "Vitest"],
      github: "https://github.com/nishik2811-cell/Contagion",
      demo: "https://contagion-five.vercel.app",
      image: "assets/contagion-screenshot.webp",
    },
    {
      name: "Rooftop",
      description:
        "AirDrop for every device, co-built with a team of three. One computer hosts a session in pure Java; phones join from the browser by scanning a QR code and send files, text and chat end-to-end encrypted (AES-256-GCM with ECDH P-256 key exchange) over local Wi-Fi, with SPAKE2 PIN pairing between computers, PIN rate-limiting, an Android host app, and Playwright browser tests.",
      tech: ["Java", "Networking", "Cryptography", "JavaScript", "Android", "Playwright"],
      github: "https://github.com/nishik2811-cell/ROOFTOP",
      androidApk: "https://github.com/nishik2811-cell/ROOFTOP/releases/latest/download/Rooftop.apk",
      demo: null,
      image: "assets/rooftop-screenshot.jpg",
    },
    {
      name: "The Crimson Sleep",
      description:
        "A 2D pixel-art horror escape game in C++17 and SFML 3, made by a team of four. Every mechanic runs on a hand-written, unit-tested data structure (no STL): the house is a graph explored with BFS/DFS, enemies use an eight-state machine with A* pathfinding, and a live in-game console draws the stacks, queues, heaps and trees as they change. Save/load, a boss fight and four endings.",
      tech: ["C++17", "SFML 3", "Data Structures", "A* / BFS / DFS", "CMake"],
      github: "https://github.com/nishik2811-cell/THE-CRIMSON-SLEEP",
      demo: null,
      image: "assets/crimson-sleep-screenshot.png",
    },
    {
      name: "Git & GitHub Workshop",
      description:
        "A beginner Git and GitHub course that runs as a tiny pixel desktop in the browser: nine modules, a Practice Lab terminal that simulates real Git with a live view of working folder, staging area, commits and remote, guided stories (branches, merge conflicts, undo), quizzes and the workshop slide decks. Built for hands-on workshop sessions; page content is generated by Python build scripts.",
      tech: ["JavaScript", "HTML", "CSS", "Python", "Git", "GitHub"],
      github: "https://github.com/nishik2811-cell/Git-GitHub-Workshop",
      demo: "https://gitgithubworkshop-ten.vercel.app/",
      image: "assets/git-workshop-screenshot.jpg",
    },
    {
      name: "Knight on the Rise",
      description:
        "A pixel-art platformer made in Godot 4. Play as a knight and collect all 21 coins across bridges, hidden ledges and an elevator ride, while dodging patrolling slimes (stomp them from above) and pits that reset the level. Written in GDScript with a coin counter and win screen, looping music and sound effects, and a browser build playable on itch.io.",
      tech: ["Godot 4", "GDScript", "Game Development", "Pixel Art"],
      github: "https://github.com/nishik2811-cell/Knight-on-the-Rise",
      demo: "https://nishik2811-cell.itch.io/knight-on-the-rise",
      image: "assets/knight-screenshot.png",
    },
    {
      name: "ARGUS",
      description:
        "An OOP-driven crime analysis system in C++ that manages and analyzes crime records, calculates risk scores, and surfaces trends across a dataset of 500 records spanning 20 Indian cities and three crime categories (violent, property, cyber). Built using STL containers, templates, inheritance, polymorphism, and exception handling.",
      tech: ["C++", "OOP", "STL", "File I/O"],
      github: "https://github.com/nishik2811-cell/ARGUS",
      demo: null,
      image: "assets/argus-screenshot.png",
    },
  ],

  currentlyWorking: [
    {
      number: "01",
      title: "FunDora",
      category: "AI for Healthcare × Computer Vision",
      description:
        "AI-assisted diabetic retinopathy screening, from fundus photo to clinician sign-off. A quality gate rejects unusable photos, a 15-model EfficientNet-B0 ensemble grades referable DR, severity and macular oedema, and Grad-CAM shows where the model looked. A LangGraph pipeline routes uncertain or referable cases to a clinician who confirms or corrects every result, with a full audit trail. Patient-grouped cross-validation: referable DR AUC 0.91, external test on a new camera AUC 0.94. Includes a read-only Retina Copilot (Ollama or Claude), PDF reports, batch upload and English/Hindi. Research prototype, not a medical device.",
      status: "Building",
      tech: ["PyTorch", "timm", "OpenCV", "FastAPI", "SQLAlchemy", "LangGraph", "React", "TypeScript", "Docker"],
      github: "https://github.com/nishik2811-cell/FunDora",
      image: "assets/fundora-screenshot.jpg",
    },
    {
      number: "02",
      title: "Book Chapter — Reinforcement Learning for Traffic Control and Decision-Making",
      category: "Research × Academic Writing",
      description:
        "Co-authoring a chapter (with Dr. Aarti Goel and Yashieta Chauhan, JIIT) for the edited volume Artificial Intelligence and Machine Learning for Intelligent Transportation Systems, to be published by Scrivener Publishing / Wiley (Scopus-indexed). The chapter covers how reinforcement learning is applied to traffic flow prediction, adaptive signal control, and pattern recognition in intelligent transportation systems.",
      status: "Writing",
      tech: ["Research", "Reinforcement Learning", "Academic Writing"],
      github: null,
      image: null,
    },
    {
      number: "03",
      title: "DSA / C++",
      category: "Algorithms × Problem Solving",
      description:
        "Sharpening data structures & algorithms in C++ — daily problem-solving to stay competition- and interview-ready.",
      status: "Learning",
      tech: [],
      github: null,
      image: null,
    },
  ],

  experience: [
    {
      role: "Online Git & GitHub Workshop",
      image: "assets/git-workshop-session.webp",
      imageWide: true,
      imageAlt: "Screen from the online workshop: VS Code with a merge conflict being resolved in the terminal, next to the call participants.",
      url: "https://gitgithubworkshop-ten.vercel.app/",
      org: "AIML Hub of JIIT",
      period: "Oct 2026",
      description:
        "Conducted an online Git and GitHub workshop for the hub's first-year members, from the first commit to branches and pushing to GitHub, using the interactive Git & GitHub Workshop course.",
    },
    {
      role: "NLP Mentor — POKEDEX: Data Analytics & NLP Workshop",
      image: "assets/nlp-workshop.webp",
      imageAlt: "A presenter explains stop words using a Pokémon-themed slide at the NLP workshop.",
      url: "https://www.linkedin.com/feed/update/urn:li:activity:7535993651789778944/",
      org: "DICE Hub of JIIT",
      period: "Nov 2026",
      description:
        "Mentored participants through the fundamentals of Natural Language Processing, its real-world applications, and core concepts like text preprocessing and tokenization.",
    },
    {
      role: "Active Technical and Management Volunteer",
      org: "AIML Hub of JIIT",
      period: "2026 — Present",
      description: "",
    },
    {
      role: "Active Technical and Management Volunteer",
      org: "DICE Hub of JIIT",
      period: "2026 — Present",
      description: "",
    },
  ],

  contact: {
    phone: "+91 93553 03520",
    email: "nishik2811@gmail.com",
    github: "https://github.com/nishik2811-cell",
    linkedin: "https://linkedin.com/in/nishita-kumari-841227240",
  },

  // Drop your real PDF in the project root at this path — nothing else
  // needs to change. Every "Resume" link/button on the site points here.
  resumeUrl: "resume.pdf",
};

if (typeof module !== "undefined") module.exports = PORTFOLIO_DATA;
