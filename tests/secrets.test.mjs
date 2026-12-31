import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Shapes of real keys and tokens. A hit names the file, line and kind, never the value.
const shapes = [
  ["private key", /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY(?: BLOCK)?-----/],
  ["GitHub token", /gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{22}/],
  ["AWS key", /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ["Google key", /AIza[0-9A-Za-z_-]{35}/],
  ["Slack token", /xox[abprs]-[0-9A-Za-z-]{10}|hooks\.slack\.com\/services\/T[A-Z0-9]+\/B[A-Z0-9]+\/[A-Za-z0-9]+/],
  ["Stripe key", /\b(?:sk|rk)_live_[0-9A-Za-z]{24}/],
  ["AI service key", /(?<![A-Za-z0-9_-])sk-(?:ant-|proj-|svcacct-)?[A-Za-z0-9_-]{32}/],
  ["npm token", /npm_[A-Za-z0-9]{36}/],
  ["signed web token", /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10}/],
  ["named secret", /(?:api[_-]?key|secret|token|passw(?:or)?d)["']?\s*[:=]\s*["'](?=[^"'\s]*\d)[A-Za-z0-9+\/=_.-]{20,}["']/i],
];

const root = fileURLToPath(new URL("..", import.meta.url));
const tracked = () =>
  execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" }).split("\0").filter(Boolean);

// Every file is read byte for byte, so pictures and PDFs are searched too.
const findings = (dir, names) => names.flatMap((name) =>
  readFileSync(join(dir, name), "latin1").split("\n").flatMap((line, i) =>
    shapes.filter(([, shape]) => shape.test(line)).map(([kind]) => `${name}:${i + 1} ${kind}`)));

const check = (dir, names) => {
  const found = findings(dir, names);
  assert.ok(!found.length, "Possible secret in:\n" + found.join("\n"));
};

test("no tracked file holds a key or token", () => {
  const names = tracked();
  assert.ok(names.includes("index.html"));
  check(root, names);
});

test("a made-up token fails with its file and line, not its value", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "secrets-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  // Joined here so that this file does not match its own search.
  const fake = ["ghp", "0".repeat(36)].join("_");
  writeFileSync(join(dir, "leak.txt"), `first line\nvalue ${fake}\n`);
  assert.throws(() => check(dir, ["leak.txt"]), (error) => {
    assert.match(error.message, /leak\.txt:2 GitHub token/);
    assert.ok(!error.message.includes(fake));
    return true;
  });
});

test("each kind of secret is recognised", () => {
  const samples = [
    ["-----BEGIN RSA ", "PRIVATE KEY-----"],
    ["github_", "pat_" + "a".repeat(30)],
    ["AK", "IA" + "A".repeat(16)],
    ["AI", "za" + "a".repeat(35)],
    ["xo", "xb-" + "1".repeat(12)],
    ["sk_", "live_" + "a".repeat(24)],
    ["sk-", "ant-" + "a".repeat(40)],
    ["np", "m_" + "a".repeat(36)],
    ["eyJ" + "a".repeat(12) + ".", "eyJ" + "b".repeat(12) + "." + "c".repeat(12)],
    ["api_key = ", '"' + "a1".repeat(12) + '"'],
  ].map((parts) => parts.join(""));
  assert.equal(samples.length, shapes.length);
  shapes.forEach(([kind, shape], i) => assert.match(samples[i], shape, kind));
});
