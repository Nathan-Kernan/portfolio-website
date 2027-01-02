import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const text = readFileSync(new URL("../_headers", import.meta.url), "utf8");

test("_headers sends each safety header for every page", () => {
  assert.match(text, /^\/\*$/m);
  for (const line of [
    /^ {2}Strict-Transport-Security: max-age=\d+$/m,
    /^ {2}X-Frame-Options: DENY$/m,
    /^ {2}Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'$/m,
    /^ {2}Permissions-Policy: camera=\(\), microphone=\(\), geolocation=\(\)$/m,
    /^ {2}X-Content-Type-Options: nosniff$/m,
    /^ {2}Referrer-Policy: strict-origin-when-cross-origin$/m,
  ]) assert.match(text, line);
});
