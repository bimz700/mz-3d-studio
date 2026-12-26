package com.mz.studio;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;
import android.widget.Toast;

import java.io.InputStream;
import java.io.OutputStream;
import java.security.MessageDigest;

public class MainActivity extends Activity {
    // Anti-modif: hash sertifikat kunci rilis resmi (dipecah supaya tidak gampang dicari)
    // dan hash aset editor yang disuntik build-apk.sh saat build.
    private static final String CERT_A = "1cbab98a300969a0815608bce84fd0aa";
    private static final String CERT_B = "b4d8960bb17ce73aa5b60a388a1e06a1";
    private static final String ASSET_SHA256 = "__ASSET_SHA256__";
    private static final int REQ_OPEN = 1001;
    private static final int REQ_CREATE = 1002;

    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private byte[] pendingBytes;
    private String pendingName;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        hideSystemUi();
        if (!integrityOk()) {
            TextView tv = new TextView(this);
            tv.setText("Mz 3D Studio\n\nAplikasi ini sudah diubah dari versi resmi "
                    + "Bima Aldyansyah (Bimz) dan tidak bisa dijalankan.\n\n"
                    + "Unduh versi resmi dari tautan yang dibagikan kreatornya.");
            tv.setTextColor(0xFFFFFFFF);
            tv.setTextSize(18);
            tv.setPadding(64, 64, 64, 64);
            tv.setBackgroundColor(0xFF0A0A0C);
            setContentView(tv);
            return;
        }

        web = new WebView(this);
        web.setBackgroundColor(0xFF000000);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        WebView.setWebContentsDebuggingEnabled(false);

        web.addJavascriptInterface(new Bridge(), "MzAndroid");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (url.startsWith("file:///android_asset/")) return false;
                openExternal(url);
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                             FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                try {
                    startActivityForResult(intent, REQ_OPEN);
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
                return true;
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    private boolean integrityOk() {
        try {
            if (!signatureOk()) return false;
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            try (InputStream in = getAssets().open("index.html")) {
                byte[] buf = new byte[65536];
                int n;
                while ((n = in.read(buf)) > 0) md.update(buf, 0, n);
            }
            return hex(md.digest()).equals(ASSET_SHA256);
        } catch (Exception e) {
            return false;
        }
    }

    private boolean signatureOk() throws Exception {
        PackageManager pm = getPackageManager();
        Signature[] sigs;
        if (Build.VERSION.SDK_INT >= 28) {
            PackageInfo pi = pm.getPackageInfo(getPackageName(),
                    PackageManager.GET_SIGNING_CERTIFICATES);
            sigs = pi.signingInfo.getApkContentsSigners();
        } else {
            @SuppressWarnings("deprecation")
            PackageInfo pi = pm.getPackageInfo(getPackageName(),
                    PackageManager.GET_SIGNATURES);
            sigs = pi.signatures;
        }
        if (sigs == null || sigs.length != 1) return false;
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        return hex(md.digest(sigs[0].toByteArray())).equals(CERT_A + CERT_B);
    }

    private static String hex(byte[] bytes) {
        StringBuilder sb = new StringBuilder(bytes.length * 2);
        for (byte b : bytes) sb.append(String.format("%02x", b));
        return sb.toString();
    }

    private void hideSystemUi() {
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemUi();
    }

    private void openExternal(String url) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        } catch (Exception e) {
            Toast.makeText(this, "Tidak bisa membuka tautan", Toast.LENGTH_SHORT).show();
        }
    }

    public class Bridge {
        @JavascriptInterface
        public void saveFile(String name, String mime, String base64) {
            runOnUiThread(() -> {
                try {
                    pendingBytes = Base64.decode(base64, Base64.DEFAULT);
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Gagal menyiapkan file", Toast.LENGTH_SHORT).show();
                    return;
                }
                pendingName = name;
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType(mimeFor(name, mime));
                intent.putExtra(Intent.EXTRA_TITLE, name);
                try {
                    startActivityForResult(intent, REQ_CREATE);
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Tidak ada aplikasi file untuk menyimpan", Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public void openUrl(String url) {
            runOnUiThread(() -> openExternal(url));
        }

        @JavascriptInterface
        public void exitApp() {
            runOnUiThread(() -> finish());
        }
    }

    private String mimeFor(String name, String mime) {
        String n = name == null ? "" : name.toLowerCase();
        if (n.endsWith(".mz3d")) return "application/octet-stream";
        if (n.endsWith(".glb")) return "model/gltf-binary";
        if (n.endsWith(".obj")) return "text/plain";
        if (n.endsWith(".stl")) return "model/stl";
        if (n.endsWith(".png")) return "image/png";
        return (mime == null || mime.isEmpty()) ? "application/octet-stream" : mime;
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_OPEN) {
            Uri[] result = null;
            if (resultCode == RESULT_OK && data != null && data.getData() != null) {
                result = new Uri[]{data.getData()};
            }
            if (fileCallback != null) {
                fileCallback.onReceiveValue(result);
                fileCallback = null;
            }
        } else if (requestCode == REQ_CREATE) {
            if (resultCode == RESULT_OK && data != null && data.getData() != null && pendingBytes != null) {
                try (OutputStream out = getContentResolver().openOutputStream(data.getData())) {
                    out.write(pendingBytes);
                    out.flush();
                    Toast.makeText(this, "Tersimpan: " + pendingName, Toast.LENGTH_SHORT).show();
                } catch (Exception e) {
                    Toast.makeText(this, "Gagal menyimpan file", Toast.LENGTH_SHORT).show();
                }
            }
            pendingBytes = null;
            pendingName = null;
        }
    }

    @Override
    public void onBackPressed() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript(
                "(window.__mzBack ? window.__mzBack() : 'exit')",
                value -> {
                    if (value != null && value.contains("exit")) finish();
                });
    }

    @Override
    protected void onPause() {
        // Tombol Home / masuk latar: autosave langsung jalan.
        if (web == null) { super.onPause(); return; }
        web.evaluateJavascript(
                "try{ if(window.flushAutosave) flushAutosave(); }catch(e){}", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web == null) return;
        web.onResume();
        hideSystemUi();
    }

    @Override
    protected void onDestroy() {
        if (web != null) web.destroy();
        super.onDestroy();
    }
}
