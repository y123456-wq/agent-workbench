import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const js = readFileSync(path.join(root, "app.js"), "utf8");
const html = readFileSync(path.join(root, "index.html"), "utf8");

test("app.js 通过 $(id) 引用的 DOM 元素都存在于 index.html", () => {
  const refs = [...new Set([...js.matchAll(/\$\("([A-Za-z0-9_-]+)"\)/g)].map((m) => m[1]))];
  const ids = new Set([...html.matchAll(/id="([A-Za-z0-9_-]+)"/g)].map((m) => m[1]));
  assert.ok(refs.length > 100, "应覆盖核心交互元素");
  const missing = refs.filter((id) => !ids.has(id));
  assert.deepEqual(missing, [], `index.html 缺失这些 id: ${missing.join(", ")}`);
});

test("默认保持本地优先，不自动启用远端模型", () => {
  assert.match(js, /useRemote:\s*false/);
});

test("静态页面不依赖外部 CDN 脚本", () => {
  assert.doesNotMatch(html, /<script[^>]+src=["']https?:\/\//i);
});
