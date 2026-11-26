// Budowanie strony: szablony z src/ + treści z src/_data/*.json (edytowane w panelu /admin) → _site/
import Image from "@11ty/eleventy-img";
import markdownIt from "markdown-it";

const md = markdownIt({ html: false, breaks: true, linkify: true, typographer: false });

// Zestawy szerokości generowanych wersji zdjęć
const WIDTHS = {
  wide: [640, 1024, 1440, 1920], // duże zdjęcia: tła, kafle, zdjęcia obok tekstu
  thumb: [400, 800],             // miniatury w galerii
  full: [2000],                  // powiększenie w galerii (lightbox)
  single: [800],                 // pojedyncze zdjęcie (np. portret)
};

const isRemote = (src) => /^https?:\/\//.test(src);
const isSvg = (src) => /\.svg$/i.test(src);
const localPath = (src) => String(src).replace(/^\/+/, "");

// Zdjęcia poglądowe z Unsplash — ich CDN sam przycina i zmniejsza
const unsplash = (src, w, q = 75) => `${src.split("?")[0]}?auto=format&fit=crop&w=${w}&q=${q}`;

// Zdjęcia lokalne (wgrane przez panel) — zmniejszane przez sharp, bez metadanych (EXIF/GPS)
const pending = [];
const IMG_OPTS = {
  formats: ["webp"],
  outputDir: "_site/assets/img/r/",
  urlPath: "assets/img/r/",
  sharpWebpOptions: { quality: 78 },
};
function localStats(src, kind) {
  const file = localPath(src);
  const opts = { ...IMG_OPTS, widths: WIDTHS[kind] };
  pending.push(Image(file, opts));
  return Image.statsSync(file, opts).webp;
}

// Adres jednej wersji zdjęcia, możliwie bliskiej szerokości `w`
function imgSrc(src, w = 1800, kind = "wide") {
  if (!src) return "";
  if (isRemote(src)) return unsplash(src, w);
  if (isSvg(src)) return localPath(src);
  const stats = localStats(src, kind);
  const fit = stats.filter((s) => s.width <= w);
  return (fit.length ? fit[fit.length - 1] : stats[0]).url;
}

// srcset dla danego zestawu szerokości
function imgSrcset(src, kind = "wide") {
  if (!src || isSvg(src)) return "";
  if (isRemote(src)) return WIDTHS[kind].map((w) => `${unsplash(src, w)} ${w}w`).join(", ");
  return localStats(src, kind).map((s) => `${s.url} ${s.width}w`).join(", ");
}

// width/height największej wersji (proporcje dla przeglądarki); dla zdjęć z Unsplash nieznane
function imgDims(src, kind = "wide") {
  if (!src || isRemote(src) || isSvg(src)) return "";
  const s = localStats(src, kind).at(-1);
  return `width="${s.width}" height="${s.height}"`;
}

// Zdjęcie do podglądu linku (Facebook, WhatsApp…): JPEG 1200 px, pełny adres URL
function ogImage(src, siteUrl) {
  if (!src || isSvg(src)) return "";
  if (isRemote(src)) return `${src.split("?")[0]}?fit=crop&w=1200&h=630&q=80&fm=jpg`;
  const file = localPath(src);
  const opts = { ...IMG_OPTS, formats: ["jpeg"], widths: [1200], sharpJpegOptions: { quality: 82 } };
  pending.push(Image(file, opts));
  return `${siteUrl}/${Image.statsSync(file, opts).jpeg[0].url}`;
}

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("assets");
  eleventyConfig.addPassthroughCopy({ "src/admin": "admin" });
  eleventyConfig.addPassthroughCopy({ ".nojekyll": ".nojekyll" });

  eleventyConfig.addFilter("imgSrc", imgSrc);
  eleventyConfig.addFilter("imgSrcset", imgSrcset);
  eleventyConfig.addFilter("imgDims", imgDims);
  eleventyConfig.addFilter("ogImage", ogImage);

  // Markdown: cały blok (akapity) i pojedyncza linijka (np. **pogrubienie** w leadzie)
  eleventyConfig.addFilter("md", (s) => md.render(String(s || "")).trim());
  eleventyConfig.addFilter("mdi", (s) => md.renderInline(String(s || "")));
  // Enter w polu tekstowym → <br>
  eleventyConfig.addFilter("nl2br", (s) =>
    String(s || "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/\r?\n/g, "<br>"));
  // "726 186 753" → "+48726186753"
  eleventyConfig.addFilter("tel", (s) => {
    const d = String(s || "").replace(/[^\d+]/g, "");
    return d.startsWith("+") ? d : `+48${d}`;
  });
  eleventyConfig.addFilter("pad2", (n) => String(n).padStart(2, "0"));
  eleventyConfig.addFilter("mailto", (email, subject, body) => {
    const q = [];
    if (subject) q.push(`subject=${encodeURIComponent(subject)}`);
    if (body) q.push(`body=${encodeURIComponent(body)}`);
    return `mailto:${email}${q.length ? "?" + q.join("&") : ""}`;
  });

  // Poczekaj, aż wszystkie wersje zdjęć zostaną zapisane
  eleventyConfig.on("eleventy.after", async () => {
    await Promise.all(pending.splice(0));
  });

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk"],
    htmlTemplateEngine: "njk",
  };
}
