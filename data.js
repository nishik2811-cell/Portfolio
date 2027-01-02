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
      score: "CGPA: 8.68",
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
        { name: "MATLAB", note: "" },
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
        { name: "NVIDIA NIM", note: "" },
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
        { name: "Next.js", note: "" },
        { name: "Tailwind CSS", note: "" },
        { name: "Vite", note: "" },
      ],
    },
    {
      category: "Desktop, Mobile & Game Development",
      items: [
        { name: "Android", note: "" },
        { name: "Electron", note: "" },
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
      name: "Stale Spreadsheet Results",
      description:
        "A small study of what an AI agent reports when its spreadsheet tool shows an outdated result. Qwen3 8B edited one input in each of ten worksheets and reported the recalculated total. When the tool showed the old total once, all ten answers were right. In an exploratory follow-up it showed the old total twice, and all ten answers were wrong, yet every saved file was correct. Adding a warning to the second outdated display helped on two of the ten tasks. The delay was deliberate, and only one model and one worksheet layout were tested.",
      tech: ["Agent Evaluation", "Qwen3 8B", "Ollama", "LibreOffice Calc"],
      stats: [["10/10", "right when the old total appeared once"], ["0/10", "right when it appeared twice"], ["2/10", "right with a warning on the second display"]],
      github: "https://github.com/nishik2811-cell/stale-spreadsheet-study",
      demo: "https://www.nishitakr.com/spreadsheet-study/",
      demoLabel: "Read the study",
      image: "assets/spreadsheet-study.webp",
      gallery: [
        { image: "assets/project-gallery/spreadsheet-runs.webp", caption: "A recorded run: the file says 216, the agent answers 210" },
        { image: "assets/project-gallery/spreadsheet-results.webp", caption: "Results across the ten tasks, before the warning test" },
        { image: "assets/project-gallery/spreadsheet-warning.webp", caption: "With a warning: the agent reads the sheet again and answers 2,825, which is right" },
      ],
    },
    {
      name: "AQI Prediction",
      description:
        "Forecasts Delhi's official Air Quality Index 1, 2 and 3 days ahead from ten years (2016 to 2026) of hourly PM2.5 and PM10 readings from 37 government monitoring stations, combined with the weather forecast, the CAMS pollution forecast and NASA satellite crop-fire data. The pipeline removes impossible readings, stuck sensors and one-hour spikes, builds a citywide median series and computes the AQI the official CPCB way. An average of three gradient-boosted models forecasts the next day's AQI with MAE 20.0 and R² 0.92, 32% more accurate than assuming tomorrow will be like today (3 days ahead: MAE 25.6, 38% more accurate), with every change chosen by time-series cross-validation. A scheduled GitHub Action refreshes the live forecasts on the dashboard every 3 hours.",
      tech: ["Python", "Pandas", "NumPy", "scikit-learn", "Gradient Boosting", "Time Series", "GitHub Actions", "HTML"],
      stats: [["20.0", "next-day error (AQI points)"], ["32%", "better than \"no change\""], ["37", "stations, 10 years"]],
      myPart:
        "My teammates built the first Random Forest pipeline. I turned it into 1 to 3 day forecasts: I recovered missing station readings from the CPCB archive, forecast 24-hour particulate averages so the AQI follows the official CPCB formula, and trained a separate model for each horizon.",
      aiDirection:
        "I validated every input with time-series cross-validation on the training years only. Delhi's GRAP restrictions added nothing and were left out; the CAMS pollution forecast cut the 3-day test error from 27.4 to 25.6 AQI points. I automated the live dashboard to refresh every three hours with GitHub Actions.",
      github: "https://github.com/nishik2811-cell/AQI_Prediction",
      demo: "https://aqiprediction-topaz.vercel.app/",
      image: "assets/aqi-forecast.png",
      gallery: [
        { image: "assets/project-gallery/aqi-model.webp", caption: "Forecast model evaluation" },
        { image: "assets/project-gallery/aqi-patterns.webp", caption: "Seasonal and hourly pollution patterns" },
      ],
    },
    {
      name: "SkillSwap",
      description:
        "A peer-to-peer platform for free lessons, paid sessions and skill swaps. An explainable Best Match score ranks people by skill fit, level, budget, time-zone overlap, language, teaching style and ratings, and each match card shows the reasons behind it. Includes private and group chat, recurring one-on-one and group sessions, LiveKit video rooms and Razorpay payments.",
      tech: ["React", "Node.js", "Express", "REST API", "PostgreSQL (Neon)", "Socket.IO", "Docker", "Render", "LiveKit", "Razorpay"],
      stats: [["62", "server tests on a real database"], ["12", "SQL migrations"], ["Live", "on Vercel, Render and Neon"]],
      myPart:
        "I built it solo. I designed the Best Match scoring, with a fallback for people who have no reviews yet and weights adjustable from the admin panel, moved the backend from MySQL to PostgreSQL, and built bookings with seat limits, weekly repeats and calendar export, plus LiveKit rooms with screen sharing, a waiting room and co-hosts.",
      aiDirection:
        "I designed the payment rules and wired Razorpay checkout into bookings and mentor payouts: mentors keep their listed price, learners see fees and GST before paying, cancelling at least 45 minutes ahead is fully refunded, and a missed session refunds the learner. I built the wallet and the admin tools for reports and disputes, deployed it on Vercel and Render, and run 62 server tests against a real database in CI.",
      github: "https://github.com/nishik2811-cell/SkillSwap",
      demo: "https://skillswap-eight-chi.vercel.app",
      image: "assets/skillswap-landing.jpg",
      gallery: [
        { image: "assets/project-gallery/skillswap-discover.webp", caption: "Best Match recommendations" },
        { image: "assets/project-gallery/skillswap-sessions.webp", caption: "Upcoming mentoring sessions" },
      ],
    },
    {
      name: "Bonk Club",
      description:
        "A social study tracker with a cat that lives in a desktop notch. Friends run timed focus rounds together, keep goals and streaks, and can bonk anyone who is slacking off, which plays across that person's whole screen. An AI planner reads lecture files from Google Classroom, Drive or a computer and spreads the topics over the days left, giving free days more and days with classes, tasks or other plans less. Study groups have a weekly ranking that counts finished days as well as hours. The notch runs on Windows, Mac and Linux, shares one live timer with the site, controls the song that is playing and shows a wave that moves with the music.",
      tech: ["Next.js", "Electron", "React", "TypeScript", "PostgreSQL (Neon)", "Google Classroom API", "NVIDIA NIM", "GitHub Actions"],
      stats: [["256", "automated tests for the site"], ["3", "desktop systems run the notch"], ["Live", "on Vercel and Neon"]],
      myPart:
        "I led Bonk Club from the first idea to the live site and the desktop app, using AI tools to write and test the code. I designed the focus rounds, the streaks, the group points and the rules for who can be bonked. I also designed the notch, which docks to any edge of the screen, opens when the mouse rests on it and brings this portfolio's cat to the desktop with a scene for every season.",
      aiDirection:
        "I tested the planner on my own lecture slides, found that it was ignoring what was inside them, and set the rules it follows now. It keeps the lecture order, gives longer and harder lectures more time and shares a missed day over the days left. I set up the Google login, database, email and hosting, and the notch's clicks, sounds and updates are tested automatically on Windows, Mac and Linux before each release.",
      github: "https://github.com/nishik2811-cell/Bonk-Club",
      demo: "https://bonk-club.vercel.app",
      download: { label: "Get the notch", url: "https://bonk-club.vercel.app/notch" },
      image: "assets/bonk-club-screenshot.webp",
      gallery: [
        { image: "assets/project-gallery/bonk-club-notch.webp", caption: "The notch in spring, rain and winter, and moving with music" },
        { image: "assets/project-gallery/bonk-club-bonk.webp", caption: "Getting bonked by a friend" },
        { image: "assets/project-gallery/bonk-club-planner.webp", caption: "Changing a study plan in the planner chat" },
      ],
    },
    {
      name: "Rooftop",
      description:
        "File, clipboard and chat sharing between phones and computers on the same local network, with no internet server or accounts; files and chat between browsers are end-to-end encrypted. Devices join from the browser by scanning a QR code, or through Rooftop Direct when there is no router. In one session you can send privately to one person, to several or to everyone, and recipients preview and save files one by one or as a batch.",
      security:
        "For private browser transfers, the sender encrypts each file with a fresh AES-256-GCM key and wraps that key separately for each selected device. The host relays the encrypted file. Devices can compare a six-digit safety code to verify each other. Computer-to-computer pairing uses the receiver’s PIN with SPAKE2, and the receiver checks the finished file with SHA-256. Repeated wrong PINs are rate-limited while valid QR joins still work. Encrypted relay copies expire after an hour or when the session ends.",
      tech: ["Java", "Networking", "Cryptography", "JavaScript", "Android", "Playwright", "GitHub Actions"],
      stats: [["AES-256", "end-to-end encryption"], ["0", "cloud servers or accounts"], ["10", "browser tests in CI"]],
      myPart:
        "I built the Java host, the Android app and the encrypted transfer layer, and integrated Keshav's and Aryan's interfaces. I designed the recipient-selection workflow so five people can share a session and still send a file to just one, with parallel uploads and a \"FOR YOU\" label on the recipient's rooftop.",
      aiDirection:
        "I built transfer monitoring (live progress, a speed graph and time left for the sender, and average speed logged on computer-to-computer transfers), resumable uploads, inbox history that survives a reload and hotspot cleanup. A five-device browser test checks that peers left out of a send see no file, notification or history entry, and I reproduced a duplicate-save bug in a test before fixing it.",
      github: "https://github.com/nishik2811-cell/ROOFTOP",
      androidApk: "https://github.com/nishik2811-cell/ROOFTOP/releases/latest/download/Rooftop.apk",
      demo: null,
      image: "assets/rooftop-screenshot.jpg",
      gallery: [
        { image: "assets/project-gallery/rooftop-phones.webp", caption: "Private transfers, recipient selection and chat on phones" },
        { image: "assets/project-gallery/rooftop-direct.webp", caption: "Joining a Rooftop Direct hotspot" },
      ],
    },
    {
      name: "Contagion",
      description:
        "An interactive epidemic simulator built as a team project for Discrete Mathematical Structures. A stochastic SIR model runs on random, small-world and scale-free contact graphs, and vaccination, distancing, isolation and BFS-based contact tracing are tested as graph operations on the same network, with repeated runs, experiment summaries and CSV/PNG export. The engine's Vitest suite, type check and build run in GitHub Actions CI on Node 22, 24 and 26.",
      tech: ["React", "TypeScript", "Tailwind CSS", "Graph Theory", "Vitest"],
      stats: [["3", "network models"], ["4", "interventions compared"], ["3", "Node versions in CI"]],
      myPart:
        "Aryan built the original simulator. I added contact tracing as a breadth-first search over the contact graph, to test how far to trace from each detected case, and CSV and PNG export to compare runs outside the app.",
      aiDirection:
        "I added screen-reader labels to the controls, separate from their help buttons, fixed overlapping chart labels, added per-page code-splitting so pages and charts load on demand, and set up CI for the simulation tests, type checks and build.",
      github: "https://github.com/nishik2811-cell/Contagion",
      demo: "https://contagion-five.vercel.app",
      image: "assets/contagion-screenshot.webp",
      gallery: [
        { image: "assets/project-gallery/contagion-network.webp", caption: "Exploring the contact network" },
        { image: "assets/project-gallery/contagion-comparison.webp", caption: "Comparing simulation outcomes" },
      ],
    },
    {
      name: "The Crimson Sleep",
      description:
        "A 2D horror game in C++17 and SFML 3, built by a team of four, whose game logic uses hand-written, unit-tested data structures instead of STL containers: the house is a graph searched with BFS and DFS, enemies path with A*, game state updates in real time with save and load, and a live console visualises the stacks, queues, heaps and trees as they change. Four endings and a two-phase boss fight.",
      tech: ["C++17", "SFML 3", "Data Structures", "A* / BFS / DFS", "CMake", "GitHub Actions"],
      stats: [["0", "STL containers"], ["8", "spider AI states"], ["4", "endings"]],
      myPart:
        "I built the enemy behaviour systems: an eight-state spider AI that combines hearing, line of sight and A* pathfinding across rooms, separate rules for the other enemies, and stealth mechanics the player can use against them.",
      aiDirection:
        "I also built the damage and recovery model, the two-phase boss fight, save-state persistence and the data structures behind the live console, which runs beside the game so a chase and its pathfinding can be watched together. I set up cross-platform builds and tests for Windows, macOS and Linux. Aryan contributed the Windows launcher.",
      github: "https://github.com/nishik2811-cell/THE-CRIMSON-SLEEP",
      demo: null,
      download: { label: "Download the game", url: "https://github.com/nishik2811-cell/THE-CRIMSON-SLEEP/releases/latest" },
      image: "assets/crimson-sleep-bedroom.png",
      // Detail-view photos; the spider's walk cycle closes the set and is never dropped.
      detailPhotos: [
        { image: "assets/project-gallery/crimson-title.webp", caption: "Title screen" },
        { image: "assets/project-gallery/crimson-devil.webp", caption: "The Devil's defeat in the two-phase boss fight" },
        { image: "assets/project-gallery/crimson-alfred.webp", caption: "Alfred's jumpscare" },
        { image: "assets/project-gallery/crimson-spider.gif", caption: "Spider walk cycle, the game's eight-state hunter", sprite: true, keep: true },
      ],
      gallery: [
        { image: "assets/project-gallery/crimson-console.webp", caption: "Live enemy AI and data-structure console" },
        { image: "assets/project-gallery/crimson-hide.webp", caption: "Hiding in a wardrobe" },
      ],
    },
    {
      name: "Git & GitHub Workshop",
      description:
        "A beginner Git and GitHub course on a tiny pixel \"Mini laptop\" in the browser: nine modules with quizzes, a Practice Lab whose Git engine shows the working folder, staging area, commits and GitHub change as you type, five guided stories, a Git Bash terminal that can push to your real GitHub account with a token, a VS Code look-alike with merge-conflict buttons, and a cheat sheet of 105 commands. Used to teach the AIML Hub's online workshop; it works offline as a single HTML file, and CI runs automated tests on the Git simulator.",
      myPart:
        "I built and taught a nine-module Git course for first-year students: the Git simulator and practice lab (real SHA-1 commit ids, branches, merges, conflicts, stash, rebase), a VS Code-style editor, a terminal that pushes to a learner's real GitHub repository, and a merge editor that shows both sides of a conflict.",
      aiDirection:
        "I made the step-by-step lesson visuals (Aryan later updated them), made the workshop-demo repository for the hands-on task and tested the instructions as a beginner would. I set up automated validation against real Git in CI: the same exercises run in both and the output is compared line by line, which caught a branch-switch message printed in the wrong order.",
      tech: ["JavaScript", "HTML", "CSS", "Python", "Git", "GitHub API", "GitHub Actions"],
      stats: [["9", "modules"], ["105", "Git commands"], ["5", "guided stories"]],
      github: "https://github.com/nishik2811-cell/Git-GitHub-Workshop",
      demo: "https://gitgithubworkshop-ten.vercel.app/",
      image: "assets/git-workshop-screenshot.jpg",
      gallery: [
        { image: "assets/project-gallery/workshop-start.webp", caption: "Starting the workshop’s Mini laptop" },
        { image: "assets/git-workshop-session.webp", caption: "Teaching the Git and GitHub workshop" },
      ],
    },
    {
      name: "Knight on the Rise",
      description:
        "A pixel-art platformer made in Godot 4. Play as a knight and collect all 21 coins across bridges, hidden ledges and an elevator ride, while dodging patrolling slimes (stomp them from above) and pits that reset the level. Written in GDScript with a coin counter and win screen, looping music and sound effects, and a browser build playable on itch.io.",
      myPart:
        "I built the knight's movement and animations, the tilemap level, coins, slimes and the moving platform in Godot, and published the browser build on itch.io.",
      aiDirection:
        "Through playtesting I traced a controls bug to approaching a slime, added the slime-stomp mechanic, fixed a level-design accessibility issue (an unreachable platform) and re-tested the jumps and enemy encounters after each change.",
      tech: ["Godot 4", "GDScript", "Game Development", "Pixel Art"],
      stats: [["21", "coins to collect"], ["Godot 4", "GDScript"], ["Web", "playable on itch.io"]],
      github: "https://github.com/nishik2811-cell/Knight-on-the-Rise",
      demo: "https://nishik2811-cell.itch.io/knight-on-the-rise",
      demoLabel: "Play online",
      image: "assets/knight-screenshot.png",
      gallery: [
        { image: "assets/project-gallery/knight-slime.webp", caption: "Slime patrol in the platforming level" },
        { image: "assets/project-gallery/knight-elevator.webp", caption: "The elevator section" },
      ],
    },
    {
      name: "ARGUS",
      description:
        "A C++ terminal application built by a team of four to manage crime records and rank locations by incident count and severity. The sample CSV contains 500 records across 20 Indian cities, and a monthly trend view reports rising and falling months and the peak month, reading dates typed into the app or loaded from CSV.",
      myPart:
        "I designed the crime record classes so a property case could store the loss in rupees, a violent case the weapon used, and a cyber case the attack type. I built the CSV import and export, added the sample dataset, and wrote the scoring logic that ranks locations using both the number and severity of recorded incidents.",
      tech: ["C++", "OOP", "STL", "File I/O"],
      stats: [["500", "crime records"], ["20", "Indian cities"], ["3", "crime categories"]],
      github: "https://github.com/nishik2811-cell/ARGUS",
      demo: null,
      image: "assets/argus-screenshot.png",
      gallery: [
        { image: "assets/project-gallery/argus-statistics.webp", caption: "Crime statistics from the sample dataset" },
        { image: "assets/project-gallery/argus-zones.webp", caption: "Zone rankings from the sample dataset" },
      ],
    },
  ],

  currentlyWorking: [
    {
      number: "01",
      title: "FunDora",
      category: "AI for Healthcare × Computer Vision",
      description:
        "AI-assisted diabetic retinopathy screening, from fundus photo to clinician sign-off. A quality gate rejects unusable photos, a 15-model EfficientNet-B0 ensemble grades referable DR, severity and macular oedema, and Grad-CAM shows where the model looked. A LangGraph pipeline routes uncertain or referable cases to a clinician who confirms or corrects every result, with a full audit trail. Patient-grouped cross-validation: referable DR AUC 0.93. On three public datasets never used in training, AUC is 0.98 (DeepDRiD), 0.95 (IDRiD) and 0.95 (Messidor-2), though a third of referable eyes are still missed on Messidor-2. Includes a read-only Retina Copilot (Ollama or Claude), PDF reports, batch upload and English/Hindi; CI checks the backend, API, inference contract and frontend. Research prototype, not a medical device.",
      status: "Building",
      tech: ["PyTorch", "timm", "OpenCV", "FastAPI", "SQLAlchemy", "LangGraph", "React", "TypeScript", "Docker"],
      myPart:
        "I led FunDora from retinal photo upload through clinician review and the final PDF report, using AI-assisted development with cross-review and testing. I set the scope of the model and the app, kept three external datasets for testing only, and kept patient images out of the public release.",
      aiDirection:
        "A cross-review found that the original referral threshold reused patient data to both choose and score it. I replaced it with an evaluation that keeps those patient groups separate, and prepared the public release with the model weights and automated checks.",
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
    email: "nishik2811@gmail.com",
    github: "https://github.com/nishik2811-cell",
    linkedin: "https://linkedin.com/in/nishita-kumari-841227240",
  },

  // Drop your real PDF in the project root at this path, nothing else
  // needs to change. Every "Resume" link/button on the site points here.
  resumeUrl: "resume.pdf",
};

if (typeof module !== "undefined") module.exports = PORTFOLIO_DATA;
