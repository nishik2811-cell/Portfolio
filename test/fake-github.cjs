// Replaces global fetch with canned GitHub API responses, so tests never hit
// the network (api/chat.js starts loading repos as soon as it's required).
// Require this BEFORE ../api/chat.js. Any non-GitHub request throws.
const DATA = require("../data.js");

const USER = DATA.contact.github.split("/").pop();
// Every repo the portfolio links to, plus the profile-README repo and an
// unrelated fork, which the chatbot must both leave out.
const OWN = [...DATA.projects, ...DATA.currentlyWorking]
  .filter((p) => p.github)
  .map((p) => p.github.split("/").pop());
const LIST = [
  ...OWN.map((name) => ({ name, fork: false })),
  { name: USER, fork: false },
  { name: "someone-elses-fork", fork: true },
].map((r) => ({
  ...r,
  description: `${r.name} test description.`,
  stargazers_count: 2,
  topics: [],
  html_url: `https://github.com/${USER}/${r.name}`,
  homepage: "",
  created_at: "2026-01-01T00:00:00Z",
  pushed_at: "2026-12-01T00:00:00Z",
}));

const SOURCE = ["const a = 1;", ...Array.from({ length: 300 }, (_, i) => `// filler ${i}`), "function riskScore() { return 42; }"].join("\n");
const COMMIT = { commit: { message: "Fake commit\n\nbody", author: { date: "2026-12-01T00:00:00Z" } } };

const requests = [];

function route(path) {
  if (path.startsWith(`/users/${USER}/repos`)) return { body: LIST };
  const m = path.match(new RegExp(`^/repos/${USER}/([^/?]+)(.*)$`));
  const repo = m && LIST.find((r) => r.name === m[1]);
  if (!repo) return { status: 404, body: { message: "Not Found" } };
  const rest = m[2];
  if (rest === "") return { body: repo };
  if (rest === "/languages") return { body: { JavaScript: 900, CSS: 100 } };
  if (rest === "/commits?per_page=1")
    return { body: [COMMIT], link: `<https://api.github.com/x?per_page=1&page=42>; rel="last"` };
  if (rest.startsWith("/commits")) return { body: [COMMIT] };
  if (rest.startsWith("/git/trees")) return { body: { tree: [{ path: "README.md", type: "blob" }, { path: "src/app.js", type: "blob" }, { path: "logo.png", type: "blob" }] } };
  if (rest === "/readme") return { text: `# ${repo.name}\nYou can push to GitHub from it.` };
  if (rest === "/contents/src/app.js")
    return { body: { size: SOURCE.length, content: Buffer.from(SOURCE).toString("base64") } };
  return { status: 404, body: { message: "Not Found" } };
}

globalThis.fetch = async (url) => {
  const u = new URL(url);
  requests.push(u.href);
  if (u.host !== "api.github.com") throw new Error(`Unexpected network request in tests: ${u.href}`);
  const { status = 200, body, text, link } = route(u.pathname + u.search);
  return new Response(text ?? JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...(link && { link }) },
  });
};

module.exports = { USER, OWN, SOURCE, requests };
