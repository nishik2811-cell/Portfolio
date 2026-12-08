# Nishita Kumari — Portfolio

**Live: [nishitakr.com](https://www.nishitakr.com)**

A personal portfolio site built as a static page — no build step, no framework.
It's themed as a night sky with a small cat mascot that hops between grassy
ledges fixed to the screen edges while the actual content (About, Education,
Projects, Work, Experience, Stack, Contact) scrolls through the middle. An AI
chatbot in the corner answers visitors' questions about Nishita's work.

![Hero: the name over a night sky, with the cat asleep on a ledge](docs/screenshots/hero.jpg)

## Screenshots

| Projects | Experience & Activities |
| --- | --- |
| ![Project card with screenshot, live-site button and description](docs/screenshots/projects.jpg) | ![Experience timeline on a dark card, with the NLP workshop photo](docs/screenshots/experience.jpg) |

| Tech Stack | Phone |
| --- | --- |
| ![Tech stack grouped into numbered dark cards](docs/screenshots/stack.jpg) | ![The experience section at phone width](docs/screenshots/mobile.jpg) |

## What's on the page

- **Projects** — each card links to GitHub, and deployed projects also get a
  "Live site ↗" button (a separate link layered over the card's cover link).
- **Currently Working On** — in-progress work (FunDora, a book chapter, DSA).
- **Experience & Activities** — a timeline; entries can carry a photo and link
  out (e.g. the LinkedIn post for the NLP workshop).
- **Tech Stack** — grouped skills, generated from `data.js`.
- **Chatbot** — answers from the portfolio data and live GitHub repos (see
  [Chatbot](#chatbot) below).

## Structure

- `index.html` — page markup and section layout
- `styles.css` — all styling: the night-sky background, ledges, shooting stars, and animations
- `data.js` — portfolio content (education, tech stack, projects, experience, contact links) as one editable data object
- `script.js` — scroll/reveal behavior, nav, and rendering `data.js` into the page
- `cat.js` — the cat mascot: movement, ledge-hopping, and its animations
- `chat.js` — floating chatbot widget (button + panel), talks to `/api/chat`
- `api/chat.js` — Vercel serverless function: LangChain.js + NVIDIA NIM, answers from `data.js`
- `assets/` — project screenshots referenced from `data.js` (`image` field on each project/currently-working entry)
- `resume.pdf` — the file every "Resume" link/button on the site points to
- `docs/screenshots/` — the README screenshots
- `desksprite/` — local reference repo (ignored, not part of the site)
- `vercel.json` — gives `api/chat.js` up to 60 s to answer

## The cat

`cat.js` draws and animates the mascot living on the ledges. A few things
it actually does:

- **Wanders on its own** — idles, sits, sleeps, stretches, and grooms on a
  randomized timer, then walks to a ledge edge and jumps to another one,
  entirely decoupled from scrolling.
- **Watches your cursor** — its eyes and head track the pointer continuously
  on devices with a real mouse; occasionally, while idle or sitting, it'll
  walk toward it.
- **Click to pet** — click the cat and it closes its eyes and gives a happy
  little tail curl and wag.
- **Reacts to landing** — the ledge it lands on gives a small settle bounce
  and its hanging vines sway.
- **Respects `prefers-reduced-motion`** — the idle loop and cursor-tracking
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

`index.html` loads `styles.css`, `data.js`, `script.js`, `cat.js`, and every
`resume.pdf` link with a manual `?v=YYYYMMDDx` query string. Bump the version
on whichever file you change — otherwise browsers (including your own local
preview) will keep serving the previously cached copy instead of your edit.
This bit us for real once already with a stale `data.js`, so it's worth
remembering whenever you swap in a new resume, not just for code changes.

## Running locally

No build tools required. Serve the folder with any static server, e.g.:

```
python -m http.server 8000
```

then open `http://localhost:8000`. The chatbot won't answer there (no `/api`);
it shows a fallback message instead.

## Chatbot

`api/chat.js` runs on Vercel and calls NVIDIA NIM (build.nvidia.com, free
developer tier, ~40 requests/min) through LangChain's OpenAI-compatible
`ChatOpenAI`. Configure it with environment variables (a gitignored `.env`
locally, project settings on Vercel; Production and Preview):

- `NVIDIA_API_KEY` — required; an `nvapi-...` key from build.nvidia.com
- `NVIDIA_MODEL` — default `nvidia/nemotron-3.5-lightning-30b-a3b`. NVIDIA
  retires models (Llama 3.3 70B is gone), so if replies start failing with a
  410, pick a current one from `https://integrate.api.nvidia.com/v1/models`
- `NVIDIA_BASE_URL` — optional; default `https://integrate.api.nvidia.com/v1`

- `GITHUB_TOKEN` — optional; the `get_github_repos` tool calls GitHub's API
  (cached 10 min). Anonymous calls are limited to ~60/hour per IP, so add a
  read-only token if it starts failing

How it answers:

- **Profile** — the system prompt carries `data.js` (education, projects,
  skills, experience, contact), so most questions need no tool call.
- **GitHub tool** — `get_github_repos` returns the 6 most recently pushed
  public repos, newest first, each with a description (the `data.js` text if
  the repo is on the site, otherwise the GitHub description or README), its
  languages, its total commit count, its latest commit message and date, and
  its link. The count comes from one `commits?per_page=1` call per repo (the
  `rel="last"` page number in the Link header is the total), and counts every
  commit on the default branch, teammates' included. Repos outside the 6 most
  recent aren't covered. Questions mentioning repos, GitHub, commits, recent,
  latest, built, working on or projects force this call (`REPO_Q`), because
  the model otherwise tends to skip it and invent an order.
- **Wording** — replies refer to Nishita by name or "they". If a reply still
  slips into she/her, the model is asked once to rewrite it. Bold markers are
  stripped.
- **Off-topic** requests are declined and steered back to Nishita's work.

The model must support tool calling (max 2 tool rounds per question).
Thinking is switched off (`enable_thinking: false`); with it on, Nemotron
spends the whole reply budget on hidden reasoning and answers with nothing.

Try it locally with `npx vercel dev`. The function caps history (6 messages),
reply length (1200 tokens), and requests (10/min per IP, per instance).
