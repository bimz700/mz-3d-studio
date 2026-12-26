/* Jembatan APK Mz 3D Studio: unduhan blob -> SAF Android,
   tautan luar -> browser, Back, dan cek panel admin.
   Disisipkan ke salinan editor saat build APK; editor web tidak berubah. */
(function () {
  var APP_VERSION = "1.0.0";
  var blobs = {};
  var origCreate = URL.createObjectURL.bind(URL);
  var origRevoke = URL.revokeObjectURL.bind(URL);
  URL.createObjectURL = function (blob) {
    var url = origCreate(blob);
    try { blobs[url] = blob; } catch (e) {}
    return url;
  };
  URL.revokeObjectURL = function (url) {
    setTimeout(function () { delete blobs[url]; }, 60000);
    return origRevoke(url);
  };

  function blobToBase64(blob, cb) {
    var reader = new FileReader();
    reader.onload = function () {
      var s = String(reader.result || "");
      cb(s.slice(s.indexOf(",") + 1));
    };
    reader.onerror = function () { cb(null); };
    reader.readAsDataURL(blob);
  }

  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (a.hasAttribute("download") && (blobs[a.href] || href.indexOf("data:") === 0)) {
      e.preventDefault();
      e.stopPropagation();
      var name = a.getAttribute("download") || "mz-3d-studio-file";
      if (blobs[a.href]) {
        var blob = blobs[a.href];
        blobToBase64(blob, function (b64) {
          if (b64 && window.MzAndroid) MzAndroid.saveFile(name, blob.type || "", b64);
        });
      } else if (window.MzAndroid) {
        var comma = href.indexOf(",");
        var meta = href.slice(5, comma);
        var mime = meta.split(";")[0] || "application/octet-stream";
        var data = href.slice(comma + 1);
        var b64 = /;base64/i.test(meta) ? data : btoa(unescape(encodeURIComponent(decodeURIComponent(data))));
        MzAndroid.saveFile(name, mime, b64);
      }
      return;
    }
    if (/^https?:\/\//i.test(href)) {
      e.preventDefault();
      if (window.MzAndroid) MzAndroid.openUrl(a.href);
    }
  }, true);

  var origOpen = window.open;
  window.open = function (url) {
    if (url && /^https?:\/\//i.test(String(url)) && window.MzAndroid) {
      MzAndroid.openUrl(String(url));
      return null;
    }
    return origOpen.apply(window, arguments);
  };

  /* Keluar Tanpa Simpan di APK benar-benar keluar aplikasi */
  document.addEventListener("click", function (e) {
    if (e.target && e.target.id === "exitDiscard" && window.MzAndroid) {
      setTimeout(function () { MzAndroid.exitApp(); }, 350);
    }
  });

  /* Back Android: dialog/menu terbuka atau di editor -> serahkan ke
     handler popstate editor; di layar awal tanpa dialog -> keluar. */
  window.__mzBack = function () {
    function shown(sel) {
      var el = document.querySelector(sel);
      return !!(el && el.classList.contains("show"));
    }
    var dialog = shown("#exitOverlay") || shown("#creditOverlay") ||
      shown("#settingsOverlay") || shown("#confirmOverlay");
    if (!dialog && shown("#startOverlay")) return "exit";
    try { history.back(); } catch (e) { return "exit"; }
    return "handled";
  };

  /* ---------- panel admin: update / pemberitahuan / perawatan ---------- */
  function cmpVer(a, b) {
    var pa = String(a || "0").split("."), pb = String(b || "0").split(".");
    for (var i = 0; i < 3; i++) {
      var d = (parseInt(pa[i], 10) || 0) - (parseInt(pb[i], 10) || 0);
      if (d) return d;
    }
    return 0;
  }
  function showCard(title, body, buttons) {
    var wrap = document.createElement("div");
    wrap.style.cssText = "position:fixed;inset:0;z-index:300;display:grid;place-items:center;" +
      "background:rgba(8,8,10,.72);padding:22px;font-family:system-ui,sans-serif";
    var card = document.createElement("div");
    card.style.cssText = "width:min(420px,100%);background:#17181d;color:#f2f2f4;border:1px solid #2c2d34;" +
      "border-radius:14px;padding:20px;box-shadow:0 18px 50px rgba(0,0,0,.5)";
    var h = document.createElement("h2");
    h.textContent = title;
    h.style.cssText = "margin:0 0 8px;font-size:19px";
    var p = document.createElement("p");
    p.textContent = body;
    p.style.cssText = "margin:0 0 16px;font-size:14px;line-height:1.5;color:#c9cad1;white-space:pre-line";
    var row = document.createElement("div");
    row.style.cssText = "display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap";
    buttons.forEach(function (b) {
      var btn = document.createElement("button");
      btn.textContent = b.label;
      btn.style.cssText = "min-height:44px;padding:0 18px;border-radius:9px;border:1px solid #3a3b44;" +
        "font-size:14px;cursor:pointer;" + (b.primary
          ? "background:#ff7a1a;color:#161006;border-color:#ff7a1a;font-weight:700"
          : "background:#22232a;color:#f2f2f4");
      btn.onclick = function () { wrap.remove(); if (b.fn) b.fn(); };
      row.appendChild(btn);
    });
    card.appendChild(h); card.appendChild(p); card.appendChild(row);
    wrap.appendChild(card);
    document.body.appendChild(wrap);
  }
  function checkPanel() {
    try {
      fetch("https://mz-3d-studio.vercel.app/api/config", { cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (cfg) {
          if (!cfg) return;
          if (cfg.maintenance && cfg.maintenance.enabled) {
            showCard("Sedang Perawatan",
              cfg.maintenance.message || "Mz 3D Studio sedang perawatan. Coba lagi nanti ya.",
              [{ label: "Mengerti", primary: true }]);
            return;
          }
          var up = cfg.update || {};
          var forced = up.minVersion && cmpVer(APP_VERSION, up.minVersion) < 0;
          if (up.latestVersion && cmpVer(up.latestVersion, APP_VERSION) > 0) {
            var btns = [];
            if (up.downloadUrl) btns.push({
              label: "Unduh Update", primary: true,
              fn: function () { if (window.MzAndroid) MzAndroid.openUrl(up.downloadUrl); }
            });
            if (!forced) btns.push({ label: "Nanti Saja" });
            showCard("Update Tersedia: " + up.latestVersion,
              (up.changelog || "Ada versi baru Mz 3D Studio.") +
              (forced ? "\n\nVersi ini wajib update untuk lanjut." : ""),
              btns.length ? btns : [{ label: "Mengerti", primary: true }]);
            return;
          }
          var ann = cfg.announcement || {};
          if (ann.enabled && (ann.title || ann.message)) {
            var key = "mz3d-ann-" + (cfg.updatedAt || ann.title);
            try {
              if (localStorage.getItem(key)) return;
              localStorage.setItem(key, "1");
            } catch (e) {}
            showCard(ann.title || "Pemberitahuan", ann.message || "",
              [{ label: "Mengerti", primary: true }]);
          }
        })
        .catch(function () { /* gagal jaringan: editor tetap jalan */ });
    } catch (e) {}
  }
  setTimeout(checkPanel, 4500);
})();
