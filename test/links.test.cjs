// Every local file and #anchor the site or README points at must exist.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const external = (u) => /^(?:[a-z]+:|\/\/)/i.test(u);
const missing = (refs) =>
  refs
    .filter((u) => u && !external(u) && !u.startsWith("#"))
    .map((u) => decodeURIComponent(u.split(/[?#]/)[0]))
    .filter((f) => !fs.existsSync(path.join(ROOT, f)));

const html = read("index.html");

test("index.html: local href/src files exist", () => {
  const refs = [...html.matchAll(/\b(?:href|src)="([^"]*)"/g)].map((m) => m[1]);
  assert.ok(refs.length > 5);
  assert.deepEqual(missing(refs), []);
});

test("index.html: #anchors point at real ids", () => {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const anchors = [...html.matchAll(/\bhref="#([^"]+)"/g)].map((m) => m[1]);
  assert.ok(anchors.length > 5);
  assert.deepEqual(anchors.filter((a) => !ids.has(a)), []);
});

test("data.js and the chat widget: images and files exist", () => {
  const refs = [];
  (function walk(v) {
    if (typeof v === "string") {
      if (/\.(?:png|jpe?g|webp|gif|svg|pdf)$/i.test(v)) refs.push(v);
    } else if (v && typeof v === "object") Object.values(v).forEach(walk);
  })(require("../data.js"));
  for (const f of ["script.js", "chat.js"]) {
    refs.push(...[...read(f).matchAll(/["'(]((?:assets|docs)\/[\w./-]+|resume\.pdf)/g)].map((m) => m[1]));
  }
  assert.ok(refs.length > 5);
  assert.deepEqual(missing(refs), []);
});

test("llms.txt lists every project from data.js", () => {
  const txt = read("llms.txt");
  const data = require("../data.js");
  const names = [...data.projects.map((p) => p.name), ...data.currentlyWorking.filter((c) => c.github).map((c) => c.title)];
  assert.deepEqual(names.filter((n) => !txt.includes(`[${n}]`)), []);
});

test("project galleries have distinct images and captions for every detail view", () => {
  for (const project of require("../data.js").projects) {
    const photos = project.gallery;
    assert.ok(photos.length >= 2, project.name);
    const images = [project.image, ...photos.map(photo => photo.image)];
    assert.equal(new Set(images).size, images.length, project.name);
    assert.ok(photos.every(photo => photo.caption.trim()), project.name);
  }
});

test("styles.css: url() files exist", () => {
  const refs = [...read("styles.css").matchAll(/url\(\s*["']?([^"')]+)/g)].map((m) => m[1]);
  assert.deepEqual(missing(refs.filter((u) => !u.startsWith("data:"))), []);
});

test("README: local links, images and #headings exist", () => {
  const md = read("README.MD");
  const refs = [...md.matchAll(/\]\(([^)\s]+)\)|\bsrc="([^"]+)"/g)].map((m) => m[1] || m[2]);
  assert.deepEqual(missing(refs), []);
  // GitHub's heading slugs: lowercase, drop punctuation, spaces -> dashes.
  const slugs = new Set(
    [...md.matchAll(/^#+\s+(.+)$/gm)].map((m) => m[1].trim().toLowerCase().replace(/[^\w\- ]/g, "").replace(/ /g, "-"))
  );
  const anchors = refs.filter((u) => u.startsWith("#")).map((u) => u.slice(1));
  assert.deepEqual(anchors.filter((a) => !slugs.has(a)), []);
});
