# Nishita Kumari: Portfolio

[![CI](https://github.com/nishik2811-cell/Portfolio/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/nishik2811-cell/Portfolio/actions/workflows/ci.yml)

**Live: [nishitakr.com](https://www.nishitakr.com)**

A personal portfolio site built as a static page, no build step, no framework.
It's themed as a night sky. Visitors are met by a landing screen with the cat
resting on its back; entering sends it leaping toward you into the site. Inside,
the same cat lives on grassy ledges fixed to the screen edges while the actual
content (About, Education, Projects, Work, Experience, Stack, Contact) scrolls
through the middle. An AI chatbot in the corner answers visitors' questions
about Nishita's work.

![Landing screen: the cat resting on its back above "Psst, this cat guards the door." and an Enter button](docs/screenshots/landing.jpg)

![Hero: the name over a night sky, with the cat sitting on a ledge and the "Click the cat to pet it" hint](docs/screenshots/hero.jpg)

## Screenshots

| Projects | Experience & Activities |
| --- | --- |
| ![Project card with screenshot, live-site button and description](docs/screenshots/projects.jpg) | ![Experience timeline on a dark card, with the NLP workshop photo](docs/screenshots/experience.jpg) |

| Tech Stack | Phone |
| --- | --- |
| ![Tech stack grouped into numbered dark cards](docs/screenshots/stack.jpg) | ![The experience section at phone width](docs/screenshots/mobile.jpg) |

## What's on the page

- **Landing screen** (`intro.js`): the cat resting on its back over the night
  sky, rocking, breathing and slowly rolling, its tail rippling. The line
  "Psst, this cat guards the door." sits above an Enter button. Entering
  (the button or the Enter key; a stray click elsewhere does nothing) makes
  the cat spring toward you as the screen
  opens into the site, and only then does the hero's own reveal play. It is
  shown once per browser session, never for links straight to a section
  (`/#projects`), and reduced motion gets a plain fade.
- **Hero**: name, tagline, and buttons to explore the work, open the resume,
  or **Copy profile for AI**, which copies `llms.txt` (the whole profile as
  plain text) to paste into ChatGPT, Claude or any AI agent.
- **Projects** appear in a looping gallery you can swipe, drag or browse with arrows and a numbered scrubber. Hovering lifts the card toward the pointer. Opening a card reveals a full-page overview with screenshots, contribution notes and links. The color transition reverses on close and respects reduced motion.
- **Currently Working On**: FunDora, a book chapter and ongoing DSA practice. FunDora also leads the project list in the “Copy profile for AI” text.
- **Experience & Activities**: a timeline; entries can carry a photo and link
  out (e.g. the LinkedIn post for the NLP workshop).
- **Tech Stack**: grouped skills, generated from `data.js`.
- **Chatbot**: answers from the portfolio data and live GitHub repos (see
  [Chatbot](#chatbot) below).

## Structure

- `index.html`: page markup and section layout, plus a tiny inline script in
  `<head>` that decides before first paint whether the landing screen shows
- `styles.css`: all styling: the night-sky background, ledges, shooting stars, and animations
- `data.js`: portfolio content (education, tech stack, projects, experience, contact links) as one editable data object
- `script.js`: scroll/reveal behavior, nav, and rendering `data.js` into the page
- `cat.js`: the cat mascot: movement, ledge-hopping, and its animations. It
  also shares its head drawing and colours (`window.portfolioCatArt`) so the
  landing cat is the same cat
- `intro.js`: the landing screen: the resting cat, its idle motion, and the
  leap into the site
- `llms.txt`: the full profile as plain text for AI agents (also what "Copy
  profile for AI" copies)
- `chat.js`: floating chatbot widget (button + panel), talks to `/api/chat`
- `api/chat.js`: Vercel serverless function: LangChain.js + NVIDIA NIM, answers from `data.js`
- `assets/`: project screenshots referenced from `data.js` (`image` field on each project/currently-working entry)
- `resume.pdf`: the file every "Resume" link/button on the site points to
- `docs/screenshots/`: the README screenshots
- `vercel.json`: gives `api/chat.js` up to 60 s to answer
- `test/`: Node tests: local links and anchors, and `/api/chat` against a fake model and fake GitHub API
- `.github/workflows/ci.yml`: runs the syntax check and tests on every push to `main` and every pull request

## The cat

`cat.js` draws and animates the mascot living on the ledges. What it does:

- **Lives its own life on its ledge**: every few seconds it takes turns
  strolling along the ledge, dozing off, stretching and washing its face
  (paw up, tongue out, a wipe over the cheek), never the same one twice in a
  row, sitting and looking slowly around in between. It never leaves its
  ledge on its own.
- **Jumps only when you scroll or point**: scrolling sends it to another
  ledge (a scroll cuts a stroll, wash or stretch short), and resting the
  pointer near another ledge sends it there (see below). Each leap is a real
  one: hind legs push off, front legs reach, and
  the body tilts along its own flight path (nose up to a higher ledge, nose
  down to a lower one).
- **Follows you**: its eyes and head track the pointer on devices with a
  mouse. Rest the pointer on another ledge and it jumps over to it; rest it
  on the cat's own ledge and it walks over beside you.
- **Pet it**: click (or tap) the cat, even while it's walking, and it stops,
  closes its eyes, wags its tail and a heart pops up. Stroking back and forth
  over it pets it too, and moving around a sleeping cat wakes it. A small
  hint, "Click the cat to pet it" ("Tap" on phones), shows on every visit
  until the cat is petted, then stays hidden for the rest of that visit.
- **Moves like a cat**: it turns smoothly between facing you and walking side
  on, walks with a diagonal gait, and its tail has momentum: it trails when
  the cat sets off, swings when it stops and whips through a jump.
- **Stays visible**: it never stands on a ledge hidden behind the nav bar.
- **Reacts to landing**: the ledge it lands on gives a small settle bounce
  and its hanging vines sway.
- **Respects `prefers-reduced-motion`**: the idle loop and cursor-tracking
  both turn off for anyone who's asked for reduced motion.

It's drawn as scalable canvas vector shapes rather than pixel-art frames, so
it stays crisp at any size. The behavior state machine (idle/walk/jump/land
loop, resize handling) is adapted from the open-source
[desksprite](https://github.com/welltilln/desksprite) (MIT); the renderer
itself is original.

## Readability over the scene

The night scene is busy (stars, ledges, the cat), so content sits on dark
surfaces rather than directly on the sky:

- About, Education, Projects, Currently Working On, Experience and Tech Stack share
  one card colour, `--card-bg` in `styles.css` (58% dark on desktop, 76% on phones so
  the scene still shows through). About and Education use 94% opacity on narrow
  screens to keep the ledges behind their text subdued.
- Sections zoom/fade in and out as they scroll past (CSS
  `animation-timeline: view()`, with a JS fallback in `script.js`). The zoom starts once 15% of the entry has passed and finishes at 95%.
  Tall sections stay at full size and opacity while their content is being read.

## Cache-busting

`index.html` loads `styles.css`, `data.js`, `script.js`, `cat.js`, `intro.js`,
`chat.js` and every `resume.pdf` link with a manual `?v=...` query string. Bump the version
on whichever file you change, otherwise browsers (including your own local
preview) will keep serving the previously cached copy instead of your edit.
This bit us for real once already with a stale `data.js`, so it's worth
remembering whenever you swap in a new resume, not just for code changes.

## Running locally

No build tools required. Serve the folder with any static server, e.g.:

```
python -m http.server 8000
```

then open `http://localhost:8000`. The chatbot won't answer there (no `/api`);
it shows a fallback message instead. The landing screen shows once per browser
session; open a new tab (or run `sessionStorage.clear()` in the console and
reload) to see it again.

## Tests and CI

```
npm ci
npm run check:syntax   # node --check on every tracked .js/.cjs file
npm test               # node:test, no API keys or network needed
```

`test/fake-github.cjs` swaps `fetch` for canned GitHub responses and the tests
script the model's replies, so the chatbot's real logic (tool forcing, repo
prefetch, path checks, pronoun and leak fixes, rate limit, error handling) runs
without calling NVIDIA or GitHub. GitHub Actions runs the same commands; the
badge at the top shows the latest result on `main`.

## Chatbot

`api/chat.js` runs on Vercel and calls NVIDIA NIM (build.nvidia.com, free
developer tier, ~40 requests/min) through LangChain's OpenAI-compatible
`ChatOpenAI`. Configure it with environment variables (a gitignored `.env`
locally, project settings on Vercel; Production and Preview):

- `NVIDIA_API_KEY`: required; an `nvapi-...` key from build.nvidia.com
- `NVIDIA_MODEL`: default `nvidia/nemotron-3.5-super-vl-120b-a12b`. It
  replaced Nemotron Lightning 30B, which was as fast but kept inventing
  details (it said Rooftop uses WebRTC). NVIDIA retires models (Llama 3.3 70B
  is gone), so if replies start failing with a 410, pick a current one from
  `https://integrate.api.nvidia.com/v1/models`. Temperature is 0.1 to keep
  answers to what the data says
- `NVIDIA_BASE_URL`: optional; default `https://integrate.api.nvidia.com/v1`

- `GITHUB_TOKEN`: strongly recommended; the GitHub tools call GitHub's API
  (cached 10 min) and listing every repo costs ~2 calls per repo. Anonymous
  calls are limited to ~60/hour per IP, so use a read-only token

How it answers:

- **Profile**: the system prompt carries `data.js` (education, projects,
  skills, experience, contact), so most questions need no tool call.
- **The site itself**: a short `SITE` note in `api/chat.js` describes the cat
  mascot and the landing screen, so "tell me about the cat" gets a real answer.
  Keep it in step with `cat.js` and `intro.js` when the cat changes.
- **GitHub tools**: three, so the bot can explore Nishita's GitHub on its own:
  - `get_github_repos` lists every public repo (up to 20), newest push first:
    a one- or two-sentence description (from the `data.js` text if the repo
    is on the site, otherwise the GitHub description or README; short so
    "what has Nishita built?" is quick to generate), languages, total commit count, latest
    commit message and date, stars and link. Forks are skipped unless the
    portfolio links to them (team projects like AQI and Contagion live in a
    teammate's repo), and so is the profile-README repo. The commit count
    comes from one `commits?per_page=1` call per repo (the `rel="last"` page
    number in the Link header is the total) and includes teammates' commits.
  - `get_repo_details(repo)` opens one repo: README (first 5,000 chars),
    every source file path (one `git/trees?recursive=1` call; images, fonts,
    `node_modules` etc. left out), last 8 commit messages, language
    percentages, stars, created date and live site.
  - `read_repo_file(repo, path, find?)` reads a file (first 4,000 chars) or
    lists a folder, e.g. `server/package.json`, so answers come from the real
    code. With `find` it returns the sections mentioning that word from
    anywhere in the file (how it found ARGUS's risk formula in a 41 KB file).
  - Guardrails: only Nishita's own listed repos (names are matched against
    the real list), paths with `..` or odd characters are rejected, binary
    and large files are refused, and README/file text is treated as data,
    never as instructions.
  - When to look things up (the model otherwise tends to skip it and make
    things up):
    - A question naming a project opens that repo before the model's first
      turn (saves a whole model round). "How / which libraries / calculate…"
      questions (`CODE_Q`) must then read a file.
    - Follow-ups that name no project ("can we actually push?") use the
      project from the visitor's last two messages and must check the repo,
      except questions about Nishita rather than a project (`PROFILE_Q`:
      CGPA, contact…).
    - Other questions mentioning repos, GitHub, commits, code, recent, latest,
      built or projects (`REPO_Q`) must call a tool.
    - Yes/no questions about a project are answered from `README.md` searched
      with `find` for the key word.
  - Speed: the repo list is loaded when the function starts, repo names are
    checked with one light call, and everything is cached for 10 minutes.
    Warm answers take about 1–6 s; the first after a cold start is slower.
- **Wording**: replies refer to Nishita by name or "they". She/her slips are
  fixed in code (`fixPronouns`, no extra model call). If a reply mentions its
  tools or internals ("returned by the GitHub tool"), the model is asked once
  to rewrite it (`LEAK`). Bold markers are stripped.
- **Off-topic** requests are declined and steered back to Nishita's work.

The model must support tool calling (max 4 tool rounds per question: list,
open a repo, read a file, answer).
Thinking is switched off (`enable_thinking: false`); with it on, Nemotron
spends the whole reply budget on hidden reasoning and answers with nothing.

Try it locally with `npx vercel dev`. The function caps history (6 messages),
reply length (1200 tokens), and requests (10/min per IP, per instance).
