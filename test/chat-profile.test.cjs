require("./fake-github.cjs");
const test = require("node:test");
const assert = require("node:assert/strict");
const { ChatOpenAI } = require("@langchain/openai");
const handle = require("../api/chat.js");
const profile = require("../data.js");

test("the chat receives the public profile and the age rolls over at midnight in India", async (t) => {
  process.env.NVIDIA_API_KEY = "test";
  let system;
  t.mock.method(ChatOpenAI.prototype, "bindTools", () => ({
    async invoke(messages) {
      system = messages[0][1];
      return { text: "OK" };
    },
  }));
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2026-11-27T18:29:59Z") });
  const req = { method: "POST", headers: {}, socket: { remoteAddress: "test" },
    body: { messages: [{ role: "user", content: "How old is Nishita?" }] } };
  const res = { status(code) { assert.equal(code, 200); return this; }, json() {} };

  await handle(req, res);
  assert.equal(Object.hasOwn(profile.contact, "phone"), false);
  assert.doesNotMatch(system, /\+91[\s-]*\d[\d\s-]{8,}\d/);
  for (const fact of [profile.contact.email, "2007-11-28", "purple", "harmonium"]) {
    assert.ok(system.includes(fact));
  }
  assert.match(system, /Current age of Nishita: 18 years/);
  t.mock.timers.tick(1000);
  await handle(req, res);
  assert.match(system, /Current age of Nishita: 19 years/);
});

test("hobby and abt her both name the instrument in the visitor's conversation", async () => {
  const messages = [];
  const req = { method: "POST", headers: {}, socket: { remoteAddress: "hobby-test" }, body: { messages } };
  for (const question of ["hobby", "abt her"]) {
    messages.push({ role: "user", content: question });
    await handle(req, {
      status(code) { assert.equal(code, 200); return this; },
      json({ reply }) {
        assert.match(reply, /plays the harmonium/i);
        assert.match(reply, /clay modelling/i);
        if (question === "abt her") assert.match(reply, /Mathematics & Computing/);
        messages.push({ role: "assistant", content: reply });
      },
    });
  }
});
