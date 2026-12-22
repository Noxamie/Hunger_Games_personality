import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const fixtures = JSON.parse(readFileSync("../scratch/fixtures.json")),
  cast = JSON.parse(readFileSync("client/src/cast.json")),
  errors = [];
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const url =
  process.env.URL || "http://127.0.0.1:4211/Hunger_Games_personality/";
const p = await browser.newPage({
  reducedMotion: "reduce",
  viewport: { width: 390, height: 844 },
  ignoreHTTPSErrors: true,
});
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
p.setDefaultTimeout(15000);
async function load(url, run, page = "result") {
  await p.goto(url);
  await p.evaluate(
    ({ run, page }) =>
      localStorage.setItem(
        "panem.mirror.v1",
        JSON.stringify({ run, page, seen: true, motion: false, l: 0 }),
      ),
    { run, page },
  );
  await p.reload();
  await p.waitForSelector(page === "result" ? ".portrait" : ".option");
}
const old = { n: 100, pos: 100, seed: 3, a: fixtures[21] };
let reference;
if (process.env.STABLE) {
  await load(process.env.STABLE, old);
  await p.click(".portrait button");
  reference = await p.locator(".rank b").allTextContents();
}
await load(url, old);
assert.equal(await p.locator(".rank").count(), 30);
await p.click(".portrait button");
if (reference)
  assert.deepEqual(await p.locator(".rank b").allTextContents(), reference);
await load(url, { ...old, pos: 1, a: { 0: [1] } }, "quiz");
assert((await p.locator(".quiz").innerText()).includes("1.0"));
assert(
  (await p.locator(".quiz").innerText()).includes(
    "Попробовать незнакомое ремесло",
  ),
);
await p.click(".foot button");
assert.equal(await p.locator(".option[aria-pressed=true]").count(), 1);
console.log("old scores and resume OK");
await load(url, { ...old, version: "1.1", a: fixtures[33] });
assert((await p.locator(".portrait h2").innerText()).includes("Уайетт"));
await p.screenshot({ path: "../scratch/wyatt.jpg" });
await p.click(".portrait button");
assert.equal(await p.locator(".rank").count(), 38);
assert.equal(
  await p.locator(".rank img").evaluateAll(async (imgs) => {
    await Promise.all(imgs.map((im) => im.decode()));
    return new Set(
      imgs.filter((im) => im.naturalWidth === 274).map((im) => im.src),
    ).size;
  }),
  38,
);
await p.click("summary");
for (let i = 0; i < 38; i++)
  if (i !== 33) {
    await p.locator("#details select").first().selectOption(String(i));
    assert((await p.locator(".radar").innerText()).includes(cast[i].name[0]));
  }
assert(
  await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
);
await p.pdf({
  path: "../PANEM-1.1-report.pdf",
  format: "A4",
  margin: { top: "15mm", bottom: "15mm", left: "15mm", right: "15mm" },
});
for (let i = 0; i < 2; i++) {
  const [dl] = await Promise.all([
    p.waitForEvent("download"),
    p.locator(".export button").nth(i).click(),
  ]);
  await dl.saveAs("../PANEM-1.1-" + (i ? "Post" : "Stories") + ".png");
}
await p.click(".brand");
await p.click(".burger");
await p.locator(".popup button").nth(2).click();
await p.waitForSelector(".grid button");
const failed = await p.locator(".grid img").evaluateAll(async (imgs) => {
  await Promise.all(
    imgs.map((im) => {
      im.loading = "eager";
      return im.decode();
    }),
  );
  return imgs.filter((im) => im.naturalWidth !== 274).length;
});
assert.equal(failed, 0);
console.log("38 images, 37 comparisons, exports OK");
await browser.close();
assert.deepEqual(errors, []);
