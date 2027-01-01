import { chromium } from "playwright";
const U = "https://tsukihara.apps.enex.studio/";
const [, , kind] = process.argv;
const ctx = (m) => ({
  viewport: { width: m ? 390 : 1440, height: m ? 844 : 900 },
  deviceScaleFactor: m ? 3 : 1,
  isMobile: m,
  hasTouch: m,
});
(async () => {
  if (kind === "portal")
    for (const m of [false, true, false, true, false, true]) {
      const b = await chromium.launch();
      const p = await (await b.newContext(ctx(m))).newPage();
      const s = await p.context().newCDPSession(p);
      await s.send("Network.enable");
      await s.send("Network.emulateNetworkConditions", {
        offline: false,
        latency: m ? 60 : 40,
        downloadThroughput: (m ? 20 : 50) * 125000,
        uploadThroughput: 625000,
      });
      let by = 0,
        bad = 0;
      s.on("Network.loadingFinished", (e) => (by += e.encodedDataLength));
      p.on("requestfailed", () => bad++);
      const t = Date.now();
      await p.goto(U, { waitUntil: "commit" });
      await p.waitForSelector(".ix-entry-gateway-entry", { timeout: 120000 });
      console.log(
        m ? "celular" : "desktop",
        "portal",
        ((Date.now() - t) / 1e3).toFixed(1) + "s",
        (by / 1e6).toFixed(1) + "MB concluidos",
        "falhas",
        bad,
      );
      await b.close();
    }
  else
    for (const m of [false, true]) {
      const w = m ? 390 : 1440,
        h = m ? 844 : 900;
      const b = await chromium.launch();
      const p = await (await b.newContext(ctx(m))).newPage();
      const seen = {},
        bad = [];
      let pend = 0;
      const im = (u) => /\.(png|webp|jpe?g)$/.test(new URL(u).pathname);
      p.on("request", (r) => {
        if (im(r.url())) pend++;
      });
      p.on("requestfinished", (r) => {
        if (im(r.url())) pend--;
      });
      p.on("requestfailed", (r) => {
        bad.push(r.url());
        if (im(r.url())) pend--;
      });
      p.on("response", (r) => {
        if (im(r.url())) seen[new URL(r.url()).pathname] = +r.headers()["content-length"] || 0;
      });
      await p.goto(U, { waitUntil: "commit" });
      await p.waitForSelector(".ix-entry-gateway-entry", { timeout: 120000 });
      await p.locator(".ix-gateway-actions button").nth(1).click();
      await p.waitForSelector(".ix-entry-gateway", { state: "detached", timeout: 60000 });
      const H = await p.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < H; y += h * 0.8) {
        await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
        await p.waitForTimeout(180);
      }
      for (let i = 0; i < 120 && pend > 0; i++) await p.waitForTimeout(500);
      console.log(
        m ? "celular" : "desktop",
        "pagina",
        Object.keys(seen).length,
        "imagens",
        (Object.values(seen).reduce((a, x) => a + x, 0) / 1e6).toFixed(1) + "MB",
        "pendentes",
        pend,
        "falhas",
        bad.length,
      );
      await b.close();
    }
})();
