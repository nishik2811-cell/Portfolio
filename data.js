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
      name: "AQI Prediction",
      description:
        "Forecasts Delhi's official Air Quality Index 1, 2 and 3 days ahead from ten years (2016 to 2026) of hourly PM2.5 and PM10 readings from 37 government monitoring stations, combined with the weather forecast, the CAMS pollution forecast and NASA satellite crop-fire data. The pipeline removes impossible readings, stuck sensors and one-hour spikes, builds a citywide median series and computes the AQI the official CPCB way. An average of three gradient-boosted models forecasts the next day's AQI with MAE 20.0 and R² 0.92, 32% more accurate than assuming tomorrow will be like today (3 days ahead: MAE 25.6, 38% more accurate), with every change chosen by time-series cross-validation. A scheduled GitHub Action refreshes the live forecasts on the dashboard every 3 hours.",
      tech: ["Python", "Pandas", "NumPy", "scikit-learn", "Gradient Boosting", "Time Series", "GitHub Actions", "HTML"],
      stats: [["20.0", "next-day error (AQI points)"], ["32%", "better than \"no change\""], ["37", "stations, 10 years"]],
      myPart:
        "My teammates built the first Random Forest pipeline. I took it from an hourly estimate to forecasts that someone in Delhi could use to plan the next three days. I chose to recover missing station readings from the CPCB archive and to forecast 24-hour particulate averages so we could calculate AQI using the official formula.",
      aiDirection:
        "I asked for separate forecasts at each horizon and tested which inputs earned their place. Delhi’s pollution restrictions added little. The CAMS pollution forecast cut three-day mean absolute error from 27.4 to 25.6 AQI points on the historical test set. I reviewed the changes and set up the dashboard to refresh every three hours.",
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
        "Best Match helps people find someone to learn from or teach. Your profile shows both the skills you offer and the ones you want to learn. You can teach for free, charge for a session or swap skills. In Discover, each person appears as an album cover with a match percentage on the front. Flip it to see why they matched, what they charge and when they’re free. You can narrow the list by skill, price, language, day or rating.",
      tech: ["React", "Node.js", "Express", "REST API", "PostgreSQL (Neon)", "Socket.IO", "Docker", "Render", "LiveKit", "Razorpay"],
      stats: [["62", "server tests on a real database"], ["12", "SQL migrations"], ["Live", "on Vercel, Render and Neon"]],
      myPart:
        "I built SkillSwap solo, from the Best Match ranking to booking and payment. The score weighs skill fit, level, budget, overlapping availability across time zones, language, teaching style, ratings and profile completeness. If someone has no reviews yet, the score uses the other signals. I also made the weights adjustable in the admin panel. Once people connect, they can chat privately or in groups, book a one-on-one or group session, set it to repeat weekly, and add it to their calendar. Video rooms support screen sharing, a waiting room and co-hosts. Both people can leave a review afterward.",
      aiDirection:
        "I moved the backend from MySQL to PostgreSQL, connected Razorpay checkout to bookings and mentor payouts, and set the payment rules myself. Mentors keep their listed price. Learners see fees and GST before checkout, get a full refund if they cancel at least 45 minutes ahead, and are refunded if the mentor misses the session. I also built the wallet and admin tools for handling reports and disputes, deployed the app, and set up CI to run 62 server tests against a real database.",
      github: "https://github.com/nishik2811-cell/SkillSwap",
      demo: "https://skillswap-eight-chi.vercel.app",
      image: "assets/skillswap-landing.jpg",
      gallery: [
        { image: "assets/project-gallery/skillswap-discover.webp", caption: "Best Match recommendations" },
        { image: "assets/project-gallery/skillswap-sessions.webp", caption: "Upcoming mentoring sessions" },
      ],
    },
    {
      name: "Rooftop",
      description:
        "Rooftop lets phones and computers share files, clipboard text and encrypted chat over local Wi-Fi. Chat one-to-one, in a group or with the whole room. Scan a QR code to join from a browser, or use Rooftop Direct when there’s no router. In the same session you can send privately to one person, choose several people, or share with everyone. Recipients see who sent the batch and how many files are coming. They can preview a file, save it individually or receive the whole batch.",
      security:
        "For private browser transfers, the sender encrypts each file with a fresh AES-256-GCM key and wraps that key separately for each selected device. The host relays the encrypted file. Devices can compare a six-digit safety code to verify each other. Computer-to-computer pairing uses the receiver’s PIN with SPAKE2, and the receiver checks the finished file with SHA-256. Repeated wrong PINs are rate-limited while valid QR joins still work. Encrypted relay copies expire after an hour or when the session ends.",
      tech: ["Java", "Networking", "Cryptography", "JavaScript", "Android", "Playwright", "GitHub Actions"],
      stats: [["AES-256", "end-to-end encryption"], ["0", "cloud servers or accounts"], ["10", "browser tests in CI"]],
      myPart:
        "I built the Java host, Android app and encrypted transfers, and integrated Keshav’s and Aryan’s interfaces. I wanted five people to be able to share a session and still send a file just to one friend. I specified the recipient picker, parallel uploads and the “FOR YOU” label on the recipient’s rooftop. Our five-device browser test sends four files to two people and checks that the other two peers see no files, notification or history entry.",
      aiDirection:
        "I wanted people to know what was happening during a large transfer. The sender’s tray shows progress, live speed, a speed graph and estimated time left. For computer-to-computer transfers, the receiving computer logs the average download speed when the file arrives. I also specified resumable uploads, inbox history that survives a reload in the same tab, and hotspot cleanup. When files saved twice on my laptop, I asked for a test that reproduced it.",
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
        "Aryan built the original epidemic simulator. I added contact tracing as a breadth-first search so we could test how far to trace from each detected case. I also added CSV and PNG export so we could compare runs outside the app.",
      aiDirection:
        "I checked the controls and charts people use to interpret an experiment. I had the AI separate the sliders’ labels from their help buttons and fixed overlapping chart labels. I made the pages and charts load on demand and set up CI for the simulation tests, type checks and build.",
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
        "A C++17 and SFML 3 horror game built by a team of four. Explore a house with locked rooms and hidden passages, manage health and fear, and decide what to do with Samara’s locket. The game has four endings, save and continue, and a live console that shows the data structures behind each room and encounter.",
      tech: ["C++17", "SFML 3", "Data Structures", "A* / BFS / DFS", "CMake", "GitHub Actions"],
      stats: [["0", "STL containers"], ["8", "spider AI states"], ["4", "endings"]],
      myPart:
        "I built the enemy movement, stealth and damage systems. The spiders investigate footsteps, use A* to find a path around walls, follow you through doors, then bite and dart back. I gave the player ways to use those senses against them. Standing still cuts the noise, switching off the lantern makes you harder to see, and hiding in a wardrobe keeps you out of reach. Other enemies have their own rules. Samara loses your trail when you stay quiet, while Carrie freezes when you face her.",
      aiDirection:
        "I tuned what happens when a hit lands. A spider bite costs 8 health and raises fear by 6. A spirit takes 25 health and knocks you back. After a hit you get two seconds to recover, and you can search drawers for health kits. I built the Devil fight around a cue you can learn. His blade glints just before a swing, and a well-timed block opens him up to a counterattack. At half health he speeds up and adds a sweeping attack. I also built the save system and the data structures behind the live console. I asked for the console to open beside the game so you could watch a chase and its pathfinding together. I directed the story, sound and scares, and set up cross-platform builds and tests. Aryan contributed the Windows launcher.",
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
        "I built and taught a nine-module Git workshop for first-year students. I wanted students to work through a change the way they would on their own computer. I asked for a VS Code-style editor where they could create and edit a file, a terminal that could push it to their GitHub repository, and a merge editor where they could see both versions of a conflict and choose what to keep.",
      aiDirection:
        "I built the Git simulator and practice lab, integrated Aryan’s step-by-step lesson visuals, and made the workshop-demo repository for the hands-on task. I tried the instructions myself and split up the steps where a beginner could lose their place. I also asked for the same exercises to run against real Git in CI. Comparing the output line by line caught a branch-switch message that appeared in the wrong order.",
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
        "I built the knight’s movement and animations, the tilemap, coins, slimes and moving platform in Godot. I playtested the level and published the browser build on itch.io.",
      aiDirection:
        "During playtesting I narrowed a controls bug down to approaching a slime, then gave the AI that sequence to investigate. I specified how a stomp should feel, used a screenshot to point out an unreachable platform, and played through the changes to check the jumps and enemy encounters together.",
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
        "A C++ terminal application built by a team of four to manage crime records and rank locations by incident count and severity. The sample CSV contains 500 records across 20 Indian cities. Its dates use YYYY-MM-DD, so the monthly trend view currently groups them incorrectly.",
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
        "AI-assisted diabetic retinopathy screening, from fundus photo to clinician sign-off. A quality gate rejects unusable photos, a 15-model EfficientNet-B0 ensemble grades referable DR, severity and macular oedema, and Grad-CAM shows where the model looked. A LangGraph pipeline routes uncertain or referable cases to a clinician who confirms or corrects every result, with a full audit trail. Patient-grouped cross-validation: referable DR AUC 0.91, external test on a new camera AUC 0.94. Includes a read-only Retina Copilot (Ollama or Claude), PDF reports, batch upload and English/Hindi; CI checks the backend, API, inference contract and frontend. Research prototype, not a medical device.",
      status: "Building",
      tech: ["PyTorch", "timm", "OpenCV", "FastAPI", "SQLAlchemy", "LangGraph", "React", "TypeScript", "Docker"],
      myPart:
        "I led FunDora from the retinal photo upload through clinician review and the final PDF report. I coordinated Claude Code and Codex through a shared project log, set the scope for the model and the app, and had the agents review each other’s work. I reserved two external datasets for testing and kept patient images out of the public release.",
      aiDirection:
        "One review changed how we measured the referral cutoff. The original estimate reused patient data to choose and score it. I approved an evaluation that kept those groups separate and signed off on 0.53 for the prototype. I also prepared the public release with the model weights and automated checks so others could run it.",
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
