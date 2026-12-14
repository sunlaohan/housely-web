import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";

const textFile = new URL("../content/copy.tsv", import.meta.url);
const assetFolder = "assets/framer/sites/";
const experience = "/#experience";
// Remove the template's Lenis component from both the initial HTML and the shared layout.
const smoothScrollMarkup =
  /<div class="framer-jo5osm-container" data-framer-name="Smooth Scroll"[^>]*><!--\$--><style>[\s\S]*?<\/style><!--\/\$--><\/div>/;
const smoothScrollRenderer =
  /\/\*#__PURE__\*\/ u\(F,\{children:\/\*#__PURE__\*\/ u\(N,\{className:\x60framer-jo5osm-container\x60,[\s\S]*?\}\)\}\)\}\),/;
const photoAssets = new Map([
  ["MmGrf8ysKLgt7WYL0OdoM7ZbOQ", "boy-1.png"],
  ["pkFEEQHllrUVNDsf95Ehjf3eoE", "girl-1.png"],
  ["Vz2dLxHbmlZ1PzAO9xr8iXPsco", "boy-2.png"],
  ["ZpKTVWIekOOBsA7RAV6WGYM9P5g", "girl-2.png"],
  ["7ckekOZAa0J28C2T3IfYTvNDv5U", "boy-1.png"],
  ["kdFGV1T3EKYjdFgyJsVnlOOxM", "girl-1.png"],
  ["oUkBi1c8nERocfQrJWNLxZ9Fipw", "boy-2.png"],
  ["gXtCqmqyeK0GXgChs5SAYht1yHc", "girl-2.png"],
]);
const counters = [
  { oldNumber: 3, oldSuffix: "×", number: 3, zh: " 步", en: " steps" },
  { oldNumber: 87, oldSuffix: "%", number: 9, zh: " 张", en: " photos" },
  { oldNumber: 5, oldSuffix: " min", number: 30, zh: " 天", en: " days" },
  { oldNumber: 12, oldSuffix: "M+", number: 2, zh: " 处", en: " fields" },
];

const escapeHtml = (value) => value.replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;",
})[char]);

function productImagesAndLinks(markup, locale) {
  const prefix = locale === "en" ? "/en" : "";
  return markup
    .replaceAll("https://apps.apple.com", experience)
    .replaceAll('href="https://play.google.com" target="_blank"', 'href="https://play.google.com"')
    .replaceAll("https://play.google.com", prefix + "/#how")
    .replaceAll("mailto:hello@margin.app", experience)
    .replace(/\/assets\/framer\/images\/X8ZAK76x8RazsGN6ZhFMMv3WG0\.png/g,
      "/assets/housely/brand-illustration.png")
    .replace(/\/assets\/framer\/images\/[^"'\x60\s,]+\.jpg/g, (url) => {
      const asset = [...photoAssets].find(([key]) => url.includes(key))?.[1];
      return asset ? "/assets/housely/" + asset : url;
    });
}

function animatedStatement(html, copy) {
  const quote = html.match(/(<div class="framer-1f0mede"[^>]*><p[^>]*><\/p><p[^>]*>)(.*?)(<\/p>)/);
  if (!quote) return html;
  const sample = quote[2].match(/<span style="text-decoration:inherit;[^>]+>/)?.[0];
  const first = "Margin is the journal that meets you where you are —";
  const second = "a prompt when you’re stuck, a nudge when you forget, and a quiet place to notice how far you’ve come.";
  const animate = (phrase) => escapeHtml(phrase).split(" ").map((part) => sample + part + "</span>").join(" ");
  return html.replace(quote[0], quote[1] + animate(copy.get(first) + " ") +
    '<span style="--framer-text-color:var(--token-MlQI_ptRk)" class="framer-text">' +
    animate(copy.get(second)) + "</span>" + quote[3]);
}

function localizeHtml(html, copy, locale) {
  const english = locale === "en";
  const lookup = new Map([...copy].flatMap(([from, to]) => [
    [escapeHtml(from), escapeHtml(to)],
    [from.replaceAll("&", "&amp;").replaceAll('"', "&quot;"), escapeHtml(to)],
  ]));

  html = html.replace(smoothScrollMarkup, "");
  html = html.replace(/>([^<>]+)</g, (original, content) => {
    const text = content.trim();
    return lookup.has(text) ? ">" + content.replace(text, lookup.get(text)) + "<" : original;
  });
  html = html.replace(/\b(aria-label|alt|content)="([^"]*)"/g, (original, key, value) =>
    lookup.has(value) ? `${key}="${lookup.get(value)}"` : original);

  for (const counter of counters) {
    html = html
      .replaceAll(`aria-label="${counter.oldNumber}${counter.oldSuffix}"`,
        `aria-label="${counter.number}${counter[locale]}"`)
      .replaceAll(`0<!-- -->${counter.oldSuffix}</span>`, `0<!-- -->${counter[locale]}</span>`);
  }
  html = animatedStatement(html, copy);
  html = productImagesAndLinks(html, locale).replace('lang="en"', `lang="${english ? "en" : "zh-CN"}"`);
  html = html.replace(
    '<script defer src="/assets/newsletter.js"></script>',
    [
      '<link rel="stylesheet" href="/assets/housely/product.css">',
      '<link rel="preload" href="/assets/housely/mini-preview.css" as="style">',
      '<script defer src="/assets/housely/product.js"></script>',
      '<script type="module" src="/assets/housely/mini-preview.js"></script>',
    ].join("\n\t"),
  );
  html = html.replace(/<link[^>]*rel="(?:icon|apple-touch-icon)"[^>]*>/g, "");
  html = html.replace("</head>", [
    '<link rel="icon" href="/assets/housely/mini-program-logo.png" type="image/png" sizes="144x144">',
    '<link rel="apple-touch-icon" href="/assets/housely/mini-program-logo.png">',
    "</head>",
  ].join("\n"));
  if (english) {
    html = html.replace('<base href="/">', '<base href="/en/">');
    html = html.replaceAll("/" + assetFolder, "/assets/en/framer/sites/");
  }
  return html;
}

function localizeModule(code, copy, locale, filename) {
  for (const [from, to] of copy) {
    const escaped = to.replace(/[\\`$]/g, "\\$&");
    code = code
      .replaceAll("`" + from + "`", () => "`" + escaped + "`")
      .replaceAll("`" + from + " `", () => "`" + escaped + " `")
      .replaceAll(JSON.stringify(from), () => JSON.stringify(to));
  }
  for (const counter of counters) {
    code = code.replaceAll(`suffix:\`${counter.oldSuffix}\`,value:${counter.oldNumber},`,
      `suffix:\`${counter[locale]}\`,value:${counter.number},`);
  }
  code = productImagesAndLinks(code, locale).replace(
    'nodeId:`UQw0Inpdt`,openInNewTab:!0',
    'nodeId:`UQw0Inpdt`,openInNewTab:!(typeof x==="string"&&x.startsWith("/")&&x.endsWith("#how"))',
  );
  if (filename.startsWith("toplevel-deps.")) {
    code = code.replace(smoothScrollRenderer, "");
  }
  if (filename.startsWith("script_main.")) {
    if (locale === "en") {
      code = code.replace(/path:`(\/(?:pricing|changelog|privacy|404)?)`/g,
        (_, path) => `path:\`/en${path}\``);
    } else {
      code = code.replace(
        "code:`en`,id:`default`,name:`English`",
        "code:`zh-CN`,id:`default`,name:`简体中文`",
      );
    }
  }
  return code;
}

export async function buildProduct(source, destination, pages) {
  const translations = (await readFile(textFile, "utf8")).trimEnd().split("\n").map((line) => line.split("\t"));
  const bundleRoot = new URL(assetFolder, source);
  const [site] = (await readdir(bundleRoot, { withFileTypes: true })).filter((entry) => entry.isDirectory());
  const bundlePath = assetFolder + site.name + "/";
  const bundle = new URL(bundlePath, source);
  const artifacts = await readdir(bundle);
  await cp(source, destination, { recursive: true });

  for (const locale of ["zh", "en"]) {
    const prefix = locale === "en" ? "en/" : "";
    const outAssets = new URL(locale === "en" ? bundlePath.replace("assets/", "assets/en/") : bundlePath, destination);
    const copy = new Map(translations.map(([from, chinese, english]) => [from, locale === "zh" ? chinese : english]));
    if (prefix) {
      await cp(bundle, outAssets, { recursive: true });
      await Promise.all(["", "pricing/", "changelog/", "privacy/"].map((directory) =>
        mkdir(new URL(prefix + directory, destination), { recursive: true })));
    }
    for (const page of pages) {
      const html = await readFile(new URL(page, source), "utf8");
      await writeFile(new URL(prefix + page, destination), localizeHtml(html, copy, locale));
    }
    for (const filename of artifacts) {
      if (!filename.endsWith(".mjs")) continue;
      const content = await readFile(new URL(filename, bundle), "utf8");
      const transformed = localizeModule(content, copy, locale, filename);
      await writeFile(new URL(filename, outAssets), transformed);
    }
  }
}
