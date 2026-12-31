import "./build.js";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { SITE } from "./src/data/site.js";
const html = (name) => readFileSync("dist/" + name + ".html", "utf8");
for (const file of readdirSync("dist").filter((f) => f.endsWith(".html"))) {
  const page = html(file.slice(0, -5));
  assert.equal(page.match(/<h1>/g)?.length, 1);
  for (const [, target] of page.matchAll(/href="\/([^"]*)"/g)) {
    assert.ok(
      existsSync("dist/" + (target || "index") + ".html") ||
        target === "index.css",
      target,
    );
  }
  assert.doesNotMatch(
    decodeURIComponent(page),
    /29名|送信完了|募集中|取材|インタビュー|interviews|掲載例|あかひげ|POTEN/i,
  );
  for (const [, addr] of page.matchAll(/mailto:([^?"]+)/g))
    assert.equal(addr, SITE.contactEmail);
}
assert.ok(html("join").includes(SITE.googleFormUrlDirect));
for (const key of ["business", "contact", "projects"]) {
  assert.ok(html(key).includes("mailto:" + SITE.contactEmail));
}
assert.match(html("projects"), /掲載中のインターン・案件はありません/);
assert.equal(html("business").match(/mailto:/g).length, 4);
for (const name of ["市原 楓真", "小林 仁", "多田 稜平", "山田 寛"])
  assert.ok(html("members").includes(name));
