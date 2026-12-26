// Minify/obfuscate ringan aset editor di dalam APK: JS di-compress + nama lokal
// diacak (terser), CSS di-minify, komentar dibuang. Nama global tidak diubah
// karena dirujuk shim APK dan handler inline, jadi fungsi tidak rusak.
const fs = require("fs");
const { minify } = require("terser");
const CleanCSS = require("clean-css");

(async () => {
  const file = process.argv[2];
  let html = fs.readFileSync(file, "utf8");
  const before = html.length;

  const scripts = [];
  html = html.replace(/<script([^>]*)>([\s\S]*?)<\/script>/g, (m, attrs, code) => {
    if (/\bsrc=/.test(attrs) || !code.trim()) return m;
    scripts.push({ attrs, code });
    return "\u0001SCRIPT" + (scripts.length - 1) + "\u0001";
  });
  for (let i = 0; i < scripts.length; i++) {
    const out = await minify(scripts[i].code, {
      compress: { passes: 2 },
      mangle: true,
      format: { comments: false },
    });
    if (!out.code) throw new Error("terser gagal di script " + i);
    scripts[i].min = out.code;
  }
  html = html.replace(/\u0001SCRIPT(\d+)\u0001/g,
    (m, i) => "<script" + scripts[i].attrs + ">" + scripts[i].min + "</script>");

  html = html.replace(/<style([^>]*)>([\s\S]*?)<\/style>/g, (m, attrs, css) => {
    const out = new CleanCSS({ level: 2 }).minify(css);
    return out.styles ? "<style" + attrs + ">" + out.styles + "</style>" : m;
  });
  html = html.replace(/<!--[\s\S]*?-->/g, "");

  fs.writeFileSync(file, html);
  console.log("minify asset", before, "->", html.length, "bytes");
})().catch((e) => { console.error(e); process.exit(1); });
