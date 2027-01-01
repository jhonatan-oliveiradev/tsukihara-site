import { chromium } from "playwright";
(async () => {
  for (const [n, port, w, mbps] of [
    ["orig", 4500, 1440, 50],
    ["final", 4503, 1440, 50],
    ["final", 4503, 1440, 50],
    ["orig", 4500, 1440, 50],
    ["orig", 4500, 390, 20],
    ["final", 4503, 390, 20],
    ["final", 4503, 390, 20],
    ["orig", 4500, 390, 20],
    ["orig", 4500, 1440, 50],
    ["final", 4503, 1440, 50],
    ["orig", 4500, 390, 20],
    ["final", 4503, 390, 20],
  ]) {
    const m = w < 700;
    const b = await chromium.launch();
    const p = await (
      await b.newContext({
        viewport: { width: w, height: m ? 844 : 900 },
        deviceScaleFactor: m ? 3 : 1,
        isMobile: m,
        hasTouch: m,
      })
    ).newPage();
    const s = await p.context().newCDPSession(p);
    await s.send("Network.enable");
    await s.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: m ? 60 : 40,
      downloadThroughput: mbps * 125000,
      uploadThroughput: 625000,
    });
    let by = 0;
    s.on("Network.dataReceived", (e) => (by += e.dataLength));
    const t = Date.now();
    await p.goto(`http://127.0.0.1:${port}/`, { waitUntil: "commit" });
    await p.waitForSelector(".ix-entry-gateway-entry", { timeout: 120000 });
    console.log(
      n,
      w,
      "portal",
      ((Date.now() - t) / 1e3).toFixed(1) + "s",
      (by / 1e6).toFixed(1) + "MB",
    );
    await b.close();
  }
  // pagina inteira
  await Promise.all(
    [
      [1440, 900],
      [390, 844],
    ].map(async ([w, h]) => {
      const b = await chromium.launch();
      const m = w < 700;
      const p = await (
        await b.newContext({
          viewport: { width: w, height: h },
          deviceScaleFactor: m ? 3 : 1,
          isMobile: m,
          hasTouch: m,
        })
      ).newPage();
      const seen = {};
      p.on("response", (r) => {
        const u = new URL(r.url()).pathname;
        if (/\.(png|webp|jpe?g)$/.test(u)) seen[u] = +r.headers()["content-length"] || 0;
      });
      await p.goto("http://127.0.0.1:4500/", { waitUntil: "commit" });
      await p.waitForSelector(".ix-entry-gateway-entry", { timeout: 60000 });
      await p.locator(".ix-gateway-actions button").nth(1).click();
      await p.waitForSelector(".ix-entry-gateway", { state: "detached", timeout: 60000 });
      const H = await p.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < H; y += h * 0.8) {
        await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
        await p.waitForTimeout(180);
      }
      await p.waitForTimeout(2000);
      console.log(
        "orig pagina",
        w,
        Object.keys(seen).length,
        (Object.values(seen).reduce((a, x) => a + x, 0) / 1e6).toFixed(1) + "MB",
      );
      await b.close();
    }),
  );
})();
