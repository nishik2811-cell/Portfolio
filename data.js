// All editable portfolio content lives here, separate from markup/behavior.
// Replace placeholder strings with real content whenever you're ready,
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
      degree: "B.Tech, Mathematics & Computing",
      score: "CGPA: 9.11",
      period: "2025 - 2029",
    },
    {
      institution: "Rahul International School, Mira Road",
      degree: "Senior Secondary (Class XII)",
      score: "84.2%",
      period: "2024 - 2025",
    },
    {
      institution: "Delhi Public School, Indirapuram",
      degree: "Secondary (Class X)",
      score: "96.2%",
      period: "2022 - 2023",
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
        { name: "Time-Series Forecasting", note: "" },
        { name: "Gradient Boosting", note: "" },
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
        { name: "GitHub Actions (CI/CD)", note: "" },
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
        "A live peer-to-peer skill exchange platform: list what you teach and what you want to learn, and SkillSwap ranks people by an explainable compatibility score (skill fit, level, budget, time-zone overlap, language). Full-stack rebuild of my earlier prototype, with a versioned Express REST API on PostgreSQL, real-time chat and presence over Socket.IO, LiveKit video rooms, Razorpay payments with transactional bookings and refunds, email/Google sign-in, an admin panel, a Dockerized backend, and 62 server tests against a real database, run with linting, migrations and the web build in GitHub Actions CI.",
      tech: ["React", "Node.js", "Express", "REST API", "PostgreSQL (Neon)", "Socket.IO", "Docker", "Render", "LiveKit", "Razorpay"],
      myPart:
        "Solo project. I ported the backend from MySQL to PostgreSQL and built Google sign-in, matching, chat, video rooms, Razorpay payments and payouts, the admin panel, emails and account deletion, then deployed it on Vercel, Render and Neon with CI.",
      aiDirection:
        "I set the payment rules myself instead of letting the AI choose them: learners pay the fees and GST on top while mentors keep their full price, a 1/3 rule, a 45-minute refund window, and mentors still get paid when a learner cancels late.",
      github: "https://github.com/nishik2811-cell/SkillSwap",
      demo: "https://skillswap-eight-chi.vercel.app",
      image: "assets/skillswap-landing.jpg",
    },
    {
      name: "AQI Prediction",
      description:
        "Forecasts Delhi's official Air Quality Index 1, 2 and 3 days ahead from ten years (2016 to 2026) of hourly PM2.5 and PM10 readings from 37 government monitoring stations, combined with the weather forecast, the CAMS pollution forecast and NASA satellite crop-fire data. The pipeline removes impossible readings, stuck sensors and one-hour spikes, builds a citywide median series and computes the AQI the official CPCB way. An average of three gradient-boosted models forecasts the next day's AQI with MAE 20.0 and R² 0.92, 32% more accurate than assuming tomorrow will be like today (3 days ahead: MAE 25.6, 38% more accurate), with every change chosen by time-series cross-validation. A scheduled GitHub Action refreshes the live forecasts on the dashboard every 3 hours.",
      tech: ["Python", "Pandas", "NumPy", "scikit-learn", "Gradient Boosting", "Time Series", "GitHub Actions", "HTML"],
      myPart:
        "Teammates built the first Random Forest pipeline. I set the new goal, forecasts 1, 2 and 3 days ahead that help with planning, and chose what to try: filling the missing Nov to Dec 2022 data, forecasting 24-hour PM averages through the official CPCB formula, and adding the CAMS pollution forecast. I had ideas like GRAP stages tested rather than assumed, stored the API keys as GitHub secrets and switched on the scheduled Action that refreshes the forecasts every 3 hours. No AI tool committed anything; I reviewed and pushed every change myself.",
      aiDirection:
        "The model only forecast tomorrow's AQI, and I asked why anyone would want that. After weighing other horizons I chose 2 to 3 days, then asked for those forecasts to stay accurate. That led to a separate model per horizon, each coming day's weather as its own input, 3- and 7-day pollution history and later the CAMS forecast, and the 3-day error fell from 28.1 to 25.6. I also caught the dashboard headline still saying \"a day\" after the change.",
      github: "https://github.com/nishik2811-cell/AQI_Prediction",
      demo: "https://aqiprediction-topaz.vercel.app/",
      image: "assets/aqi-forecast.png",
    },
    {
      name: "Contagion",
      description:
        "An interactive epidemic simulator built as a team project for Discrete Mathematical Structures. A stochastic SIR model runs on random, small-world and scale-free contact graphs, and vaccination, distancing, isolation and BFS-based contact tracing are tested as graph operations on the same network, with repeated runs, experiment summaries and CSV/PNG export. The engine's Vitest suite, type check and build run in GitHub Actions CI on Node 22, 24 and 26.",
      tech: ["React", "TypeScript", "Tailwind CSS", "Graph Theory", "Vitest"],
      myPart:
        "Aryan built the first simulator. I added contact tracing and result export, screen-reader labels and code-splitting so pages and charts load on demand, renamed it Contagion, wrote the README with screenshots, fixed overlapping chart labels and set up CI.",
      aiDirection:
        "The sliders and fields had no labels a screen reader could read, and chart labels overlapped. I checked both myself and had the AI fix them, then confirmed the fixes in the app.",
      github: "https://github.com/nishik2811-cell/Contagion",
      demo: "https://contagion-five.vercel.app",
      image: "assets/contagion-screenshot.webp",
    },
    {
      name: "Rooftop",
      description:
        "AirDrop for every device (Mac to Android, iPhone to Windows), co-built with a team of three. A computer or the Android app hosts a session in pure Java; phones and laptops join from the browser by scanning a QR code and send files, text and chat end-to-end encrypted (AES-256-GCM with ECDH P-256 key exchange) over local Wi-Fi. Rooftop Direct lets the host start its own Wi-Fi hotspot, so no router or internet is needed. SPAKE2 PIN pairing between computers and PIN rate-limiting; GitHub Actions CI runs a Java self-test, Playwright browser tests and an Android build check.",
      tech: ["Java", "Networking", "Cryptography", "JavaScript", "Android", "Playwright", "GitHub Actions"],
      myPart:
        "I built and maintain most of Rooftop (90 of 99 commits): the Java host, end-to-end encrypted transfers and chat, the PIN-secured link between computers, limits on PIN guessing and connections, resumable 4 MB batches, the Android app, Rooftop Direct and CI. I merged Keshav's UI work and Aryan's v2 UI into one release.",
      aiDirection:
        "For Rooftop Direct I gave the AI a full spec: native hotspots on Android and Linux, Windows detection, guided steps on macOS, and hard rules (never switch off a hotspot the user made, restore network settings on stop, keep encryption unchanged, add tests). Testing on my laptop, I found files saving twice and had it reproduce the bug in a test before fixing it. Its first PIN-guessing limit also locked out phones that scan the QR code, so I had it redone.",
      github: "https://github.com/nishik2811-cell/ROOFTOP",
      androidApk: "https://github.com/nishik2811-cell/ROOFTOP/releases/latest/download/Rooftop.apk",
      demo: null,
      image: "assets/rooftop-screenshot.jpg",
    },
    {
      name: "The Crimson Sleep",
      description:
        "A 2D pixel-art horror escape game in C++17 and SFML 3, made by a team of four. Every mechanic runs on a hand-written, unit-tested data structure (no STL): the house is a graph explored with BFS/DFS, enemies use an eight-state machine with A* pathfinding, and a live in-game console draws the stacks, queues, heaps and trees as they change. Save/load, a boss fight and four endings. GitHub Actions builds ready-to-play downloads for Windows, macOS and Linux and runs the unit tests on all three.",
      tech: ["C++17", "SFML 3", "Data Structures", "A* / BFS / DFS", "CMake", "GitHub Actions"],
      myPart:
        "I wrote nearly all the code (79 of 81 commits; Aryan added the Windows launcher): the hand-written data structures, the eight-state spider AI with A* and BFS, the live console, the two-phase boss fight, save and continue, and the GitHub Actions builds for Windows, macOS and Linux.",
      aiDirection:
        "The AI first put the live console inside the play area, which squeezed the game. I had it rebuilt beside the game, keeping the game camera as it was.",
      github: "https://github.com/nishik2811-cell/THE-CRIMSON-SLEEP",
      demo: null,
      download: { label: "Download the game", url: "https://github.com/nishik2811-cell/THE-CRIMSON-SLEEP/releases/latest" },
      image: "assets/crimson-sleep-bedroom.png",
    },
    {
      name: "Git & GitHub Workshop",
      description:
        "A beginner Git and GitHub course on a tiny pixel \"Mini laptop\" in the browser: nine modules with quizzes, a Practice Lab whose Git engine shows the working folder, staging area, commits and GitHub change as you type, five guided stories, a Git Bash terminal that can push to your real GitHub account with a token, a VS Code look-alike with merge-conflict buttons, and a cheat sheet of 105 commands. Used to teach the AIML Hub's online workshop; it works offline as a single HTML file, and CI runs automated tests on the Git simulator.",
      myPart:
        "I led the project and wrote most of it (87 of the 91 commits on main): the Mini laptop's simulated Git Bash and Git engine (real SHA-1 commit ids, a real .git folder, branches, merges, conflicts, detached HEAD, stash, revert, rebase), the VS Code-style editor, the desktop and its apps, the nine modules, story mode, the cheat sheet and Real GitHub mode, which pushes to a learner's own repository. I merged a teammate's step-by-step lesson visuals, set up hosting and analytics on Vercel, and added CI. I also made the workshop-demo repo, the worked example of the hands-on task, which learners can do in Real GitHub mode or with real Git on their own computer.",
      aiDirection:
        "I asked the AI for CI that tests the Git simulator, terminal commands, branching, merging and file operations, with strict rules: minimal permissions, supported Action versions, nothing that breaks the deployment, and real failures fixed, not skipped. I also had it check the simulator against real Git, typing each scenario into both and comparing the output line by line, commit ids included. That caught bugs we had missed, including a live one where the missions card showed \"[object Object]\" instead of the mission text. For the hands-on task, I tested the instructions step by step and had the confusing long way split into clear steps. I reviewed and ran every change, then committed and pushed it myself.",
      tech: ["JavaScript", "HTML", "CSS", "Python", "Git", "GitHub API", "GitHub Actions"],
      github: "https://github.com/nishik2811-cell/Git-GitHub-Workshop",
      demo: "https://gitgithubworkshop-ten.vercel.app/",
      image: "assets/git-workshop-screenshot.jpg",
    },
    {
      name: "Knight on the Rise",
      description:
        "A pixel-art platformer made in Godot 4. Play as a knight and collect all 21 coins across bridges, hidden ledges and an elevator ride, while dodging patrolling slimes (stomp them from above) and pits that reset the level. Written in GDScript with a coin counter and win screen, looping music and sound effects, and a browser build playable on itch.io.",
      myPart:
        "Built the base game in Godot: the knight's movement and animations, the tilemap level, coins, the slime enemy, the moving platform and the coin counter. Playtested it, named it, and published it on itch.io with a play-in-browser build.",
      aiDirection:
        "Playtesting showed the jump and forward keys stopped responding whenever a slime came near; I reported that exact symptom for the AI to fix. I then asked for a slime-stomp mechanic, used a screenshot to fix an unreachable platform, and gave a finished game as the target for the level's scope while asking for a layout of our own. I played through every fix before moving on.",
      tech: ["Godot 4", "GDScript", "Game Development", "Pixel Art"],
      github: "https://github.com/nishik2811-cell/Knight-on-the-Rise",
      demo: "https://nishik2811-cell.itch.io/knight-on-the-rise",
      image: "assets/knight-screenshot.png",
    },
    {
      name: "ARGUS",
      description:
        "An OOP-driven crime analysis system in C++, built by a team of four, that manages and analyzes crime records, calculates risk scores, and surfaces trends across a dataset of 500 records spanning 20 Indian cities and three crime categories (violent, property, cyber). Built using STL containers, templates, inheritance, polymorphism, and exception handling.",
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
        "AI-assisted diabetic retinopathy screening, from fundus photo to clinician sign-off. A quality gate rejects unusable photos, a 15-model EfficientNet-B0 ensemble grades referable DR, severity and macular oedema, and Grad-CAM shows where the model looked. A LangGraph pipeline routes uncertain or referable cases to a clinician who confirms or corrects every result, with a full audit trail. Patient-grouped cross-validation: referable DR AUC 0.91, external test on a new camera AUC 0.94. Includes a read-only Retina Copilot (Ollama or Claude), PDF reports, batch upload and English/Hindi; CI checks the backend, API, inference contract and frontend. Research prototype, not a medical device.",
      status: "Building",
      tech: ["PyTorch", "timm", "OpenCV", "FastAPI", "SQLAlchemy", "LangGraph", "React", "TypeScript", "Docker"],
      myPart:
        "I led the end-to-end build: photo quality check, DR grading, Grad-CAM heatmaps, clinician review and PDF reports, on React, FastAPI, LangGraph and PyTorch. I ran a two-agent AI workflow (Claude Code and Codex working from a shared coordination doc), set the scope, reviewed the output and made the final calls on model, data and product. I set the data rules (external datasets only for training, the external test set kept unseen, no patient or licensed images published) and prepared the public release with model weights and CI.",
      aiDirection:
        "When asking the agents to improve accuracy, I made them cross-review each other's methods instead of trusting either one. That review found the original threshold choice leaked test information, so I approved a nested, leak-free estimate and moved the deployed threshold to 0.53 (88.8% sensitivity, 67.3% specificity). I also kept the external test set for final testing only, so the 0.94 AUC is a true held-out result.",
      github: "https://github.com/nishik2811-cell/FunDora",
      image: "assets/fundora-screenshot.jpg",
    },
    {
      number: "02",
      title: "Book Chapter: Reinforcement Learning for Traffic Control and Decision-Making",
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
        "Sharpening data structures & algorithms in C++ with daily problem-solving to stay competition- and interview-ready.",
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
      role: "NLP Mentor, POKEDEX: Data Analytics & NLP Workshop",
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
      period: "2026 - Present",
      description: "",
    },
    {
      role: "Active Technical and Management Volunteer",
      org: "DICE Hub of JIIT",
      period: "2026 - Present",
      description: "",
    },
  ],

  contact: {
    phone: "+91 93553 03520",
    email: "nishik2811@gmail.com",
    github: "https://github.com/nishik2811-cell",
    linkedin: "https://linkedin.com/in/nishita-kumari-841227240",
  },

  // Drop your real PDF in the project root at this path, nothing else
  // needs to change. Every "Resume" link/button on the site points here.
  resumeUrl: "resume.pdf",
};

if (typeof module !== "undefined") module.exports = PORTFOLIO_DATA;
