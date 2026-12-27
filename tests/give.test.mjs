import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");

function buttonHrefs(source) {
  return [...source.matchAll(/<a\b[^>]*class="button"[^>]*>/g)].map((match) => {
    const href = match[0].match(/\bhref="([^"]+)"/);
    assert.ok(href, `button is missing href: ${match[0]}`);
    return href[1];
  });
}

describe("Give Direct page", () => {
  it("keeps the core promise that izzianity27 never touches charity gifts", () => {
    assert.match(html, /Give direct\. We never touch the money\./);
    assert.match(html, /does not collect donations, hold donations, or take a cut of donations/);
    assert.match(html, /official donation page/);
    assert.match(html, /authored by izzie/);
  });

  it("sends each charity button to that organization's official donation page", () => {
    const hrefs = buttonHrefs(html);
    assert.deepEqual(hrefs.slice(0, 3), [
      "https://www.stjude.org/donate/donate-to-st-jude-now.html",
      "https://soberlivingamerica.org/donate/",
      "https://ronaldmcdonaldhouse.org/donate",
    ]);
  });

  it("does not send charity buttons to a homepage or a general get-involved page", () => {
    assert.doesNotMatch(html, /href="https:\/\/soberlivingamerica\.org\/"/);
    assert.doesNotMatch(html, /href="https:\/\/ronaldmcdonaldhouse\.org\/get-involved"/);
  });

  it("keeps site-cost support on a separate Stripe door from charity giving", () => {
    const hrefs = buttonHrefs(html);
    assert.equal(hrefs.length, 4);
    assert.equal(hrefs[3], "https://donate.stripe.com/dRm8wP6y35Zpdps8p2eME0b");
    assert.match(html, /not a charitable donation/);
    assert.match(html, /never mixed with charity giving/);
    for (const href of hrefs.slice(0, 3)) {
      assert.doesNotMatch(href, /stripe\.com/);
    }
  });
});
