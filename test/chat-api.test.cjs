// /api/chat with a scripted fake model and fake GitHub: no API key, no network.
const fakeGithub = require("./fake-github.cjs");
const { test, mock } = require("node:test");
const assert = require("node:assert/strict");
const { ChatOpenAI } = require("@langchain/openai");
const { AIMessage, ToolMessage } = require("@langchain/core/messages");

process.env.NVIDIA_API_KEY = "fake-key-for-tests";
const handle = require("../api/chat.js");

// The handler builds its models once per process, so every fake model calls
// whatever `script` the current test set. `calls` records what it was given.
let script;
let calls = [];
const fakeModel = (forced) => ({
  async invoke(convo) {
    calls.push({ forced, convo: [...convo] });
    return script({ forced, convo, round: calls.length - 1 });
  },
});
mock.method(ChatOpenAI.prototype, "bindTools", (tools, opts) => fakeModel(opts?.tool_choice === "required"));
mock.method(ChatOpenAI.prototype, "invoke", (convo) => fakeModel(false).invoke(convo));

const say = (text) => new AIMessage(text);
const callTool = (name, args = {}) =>
  new AIMessage({ content: "", tool_calls: [{ id: `c${calls.length}`, name, args, type: "tool_call" }] });
const toolResults = (convo) => convo.filter((m) => m instanceof ToolMessage).map((m) => String(m.content));

let ipN = 0;
async function ask(question, { method = "POST", messages, ip = `10.0.0.${++ipN}` } = {}) {
  const out = {};
  const req = {
    method,
    headers: { "x-forwarded-for": ip },
    socket: { remoteAddress: ip },
    body: { messages: messages || [{ role: "user", content: question }] },
  };
  const res = {
    status(code) { out.status = code; return this; },
    json(body) { out.body = body; return this; },
  };
  calls = [];
  await handle(req, res);
  return out;
}

const PROJECT = require("../data.js").projects.find((p) => p.github);
const REPO = PROJECT.github.split("/").pop();

test("rejects non-POST requests", async () => {
  const { status } = await ask("hi", { method: "GET" });
  assert.equal(status, 405);
});

test("rejects empty or malformed conversations", async () => {
  for (const messages of [[], [{ role: "assistant", content: "hi" }], [{ role: "system", content: "x" }], "nope"]) {
    const { status } = await ask(null, { messages });
    assert.equal(status, 400);
  }
});

test("rate-limits one visitor to 10 messages a minute", async () => {
  const ip = "10.9.9.9";
  for (let i = 0; i < 10; i++) assert.equal((await ask("hobby", { ip })).status, 200);
  assert.equal((await ask("hobby", { ip })).status, 429);
  assert.equal((await ask("hobby")).status, 200, "other visitors are unaffected");
});

test("repo questions force a GitHub tool call and use its real-looking data", async () => {
  script = ({ forced, convo, round }) => {
    if (round === 0) {
      assert.ok(forced, "first round must force a tool call");
      return callTool("get_github_repos");
    }
    const [repos] = toolResults(convo).map(JSON.parse);
    assert.ok(repos.every((r) => r.name !== fakeGithub.USER && r.name !== "someone-elses-fork"));
    assert.equal(repos[0].total_commits, 42);
    assert.equal(repos[0].recency_rank, 1);
    return say(`She built ${repos[0].name} — fast. Her **latest** commit: ${repos[0].latest_commit.message}.`);
  };
  const { status, body } = await ask("What has Nishita built recently?");
  assert.equal(status, 200);
  assert.match(body.reply, /^Nishita built \S+, fast\. Nishita's latest commit: Fake commit\.$/);
});

test("a named project is opened up front and files are read safely", async () => {
  script = ({ forced, convo, round }) => {
    const results = toolResults(convo);
    if (round === 0) {
      assert.ok(forced);
      const details = JSON.parse(results[0]);
      assert.equal(details.name, REPO);
      assert.deepEqual(details.files, ["README.md", "src/app.js"], "binary files are hidden");
      return new AIMessage({
        content: "",
        tool_calls: [
          { id: "a", name: "read_repo_file", args: { repo: REPO, path: "../../etc/passwd" }, type: "tool_call" },
          { id: "b", name: "read_repo_file", args: { repo: "torvalds/linux", path: "README" }, type: "tool_call" },
          { id: "c", name: "read_repo_file", args: { repo: REPO.toLowerCase(), path: "src/app.js", find: "riskscore" }, type: "tool_call" },
        ],
      });
    }
    const [, bad, other, found] = results;
    assert.equal(bad, "Invalid file path.");
    assert.match(other, /^No public repo/);
    assert.match(found, /function riskScore\(\)/, "find reaches past the first 4000 chars");
    assert.ok(found.length < fakeGithub.SOURCE.length);
    return say("It returns 42.");
  };
  const { status, body } = await ask(`How does ${PROJECT.name || PROJECT.title} work?`);
  assert.equal(status, 200);
  assert.equal(body.reply, "It returns 42.");
});

test("a follow-up without a project name still checks that project", async () => {
  script = ({ forced, convo }) => {
    assert.ok(forced);
    assert.match(toolResults(convo)[0], /You can push to GitHub/);
    return say("Yes, you can push.");
  };
  const messages = [
    { role: "user", content: `Tell me about ${PROJECT.name || PROJECT.title}` },
    { role: "assistant", content: "It is a project." },
    { role: "user", content: "can you push from it?" },
  ];
  assert.equal((await ask(null, { messages })).body.reply, "Yes, you can push.");
});

test("typo'd recent-work questions and their follow-ups still check GitHub", async () => {
  const forcedFor = async (question, messages) => {
    script = ({ forced }) => say(forced ? "checked" : "guessed");
    return (await ask(question, { messages })).body.reply;
  };
  assert.equal(await forcedFor("On what nishita latesly worked on"), "checked");
  assert.equal(await forcedFor(null, [
    { role: "user", content: "On what nishita latesly worked on" },
    { role: "assistant", content: "FunDora, SkillSwap and ARGUS." },
    { role: "user", content: "Are you sure?" },
  ]), "checked");
  assert.equal(await forcedFor("What is Nishita's CGPA?"), "guessed", "profile questions skip the lookup");
});

test("questions about the site's cat are answered from the site notes", async () => {
  script = ({ forced, convo }) => {
    assert.ok(!forced, "no GitHub lookup needed for the mascot");
    const system = convo[0][1];
    assert.match(system, /About this website/);
    assert.match(system, /mascot is a small cream-coloured cat/);
    assert.match(system, /guards the door/);
    return say("It's the site's cat. Click it to pet it.");
  };
  const { status, body } = await ask("Tell abt the cat");
  assert.equal(status, 200);
  assert.equal(body.reply, "It's the site's cat. Click it to pet it.");
});

test("answers that mention internals are rewritten once", async () => {
  script = ({ round }) =>
    round === 0 ? say("According to the GitHub tool, Nishita has 3 repos.") : say("Nishita has 3 repos.");
  const { body } = await ask("Hi there");
  assert.equal(calls.length, 2);
  assert.match(calls[1].convo.at(-1)[1], /^Rewrite your last answer/);
  assert.equal(body.reply, "Nishita has 3 repos.");
});

test("model failures return 502 without leaking the key or the error", async () => {
  const quiet = mock.method(console, "error", () => {});
  script = () => { throw new Error(`401 bad key ${process.env.NVIDIA_API_KEY}`); };
  const { status, body } = await ask("Hi there");
  quiet.mock.restore();
  assert.equal(status, 502);
  assert.match(body.reply, /unavailable/);
  assert.ok(!body.reply.includes(process.env.NVIDIA_API_KEY));
});

test("no request left the machine except to the fake GitHub API", () => {
  assert.ok(fakeGithub.requests.length > 0);
  for (const url of fakeGithub.requests) assert.match(url, /^https:\/\/api\.github\.com\//);
});
