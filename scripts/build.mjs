import { access, readFile, rm } from "node:fs/promises";
import { buildProduct } from "./product.mjs";

const source = new URL("../site/", import.meta.url);
const destination = new URL("../dist/", import.meta.url);
const pages = [
  "index.html",
  "pricing/index.html",
  "changelog/index.html",
  "privacy/index.html",
  "404.html",
];
const localAsset = /\/(assets\/[\w./%+@~-]+\.[a-z0-9]+)(?=["'\s),<]|$)/gi;

await rm(destination, { recursive: true, force: true });
await buildProduct(source, destination, pages);

const references = new Set();
for (const prefix of ["", "en/"]) {
  for (const page of pages) {
    const html = await readFile(new URL(prefix + page, destination), "utf8");
    for (const match of html.matchAll(localAsset)) {
      references.add(match[1]);
    }
  }
}

await Promise.all([...references].map((path) => access(new URL(path, destination))));
console.log(`Built ${pages.length * 2} localized pages and verified ${references.size} asset references in dist/.`);
