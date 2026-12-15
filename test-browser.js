/* CV Naija — headless browser tests + screenshots */
const http = require("http"), fs = require("fs"), path = require("path");
const puppeteer = require("/home/hatch/workspace/demo-video/node_modules/puppeteer");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".png": "image/png", ".webmanifest": "application/manifest+json" };
const siteDir = path.join(__dirname, "site");
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]); if (p === "/") p = "/index.html";
  fs.readFile(path.join(siteDir, p), (err, data) => {
    if (err) { res.writeHead(404); res.end("nf"); return; }
    res.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" });
    res.end(data);
  });
});
let pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log("PASS —", n); } else { fail++; console.log("FAIL —", n); } }
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  await new Promise(r => server.listen(0, r));
  const port = server.address().port;
  const browser = await puppeteer.launch({ args: ["--no-sandbox"] });
  const page = await browser.newPage();
  const errors = [];
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", e => errors.push(String(e)));
  page.on("dialog", d => d.accept());

  await page.setViewport({ width: 1440, height: 1000 });
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle0", timeout: 30000 });
  await sleep(600);

  /* Sample preloaded + labelled */
  let doc = await page.$eval("#cvDoc", el => el.textContent);
  ok("sample name in preview", doc.includes("Adaeze Okafor"));
  ok("sample title in preview", doc.includes("Customer Support Specialist"));
  ok("sample banner visible", await page.$eval("#sampleBanner", el => !el.hidden));
  ok("sample tag visible", await page.$eval("#sampleTag", el => !el.hidden));
  ok("NYSC in preview", doc.includes("NYSC completed"));
  ok("references on request", doc.includes("References available on request"));
  ok("dates formatted", doc.includes("Mar 2022 – Present"));
  ok("duration shown", /\(\d+ yrs?( \d+ mos?)?\)/.test(doc));
  ok("modern template default", await page.$eval(".cv-page", el => el.className.includes("tpl-modern")));
  ok("completeness high for sample", await page.$eval("#meterText",
    el => parseInt(el.textContent.match(/(\d+)%/)[1], 10) >= 90));
  await page.screenshot({ path: path.join(__dirname, "test-screenshot-desktop.png") });
  const docEl = await page.$("#cvDoc");
  await docEl.screenshot({ path: path.join(__dirname, "test-screenshot-doc.png") });

  /* Edit name -> preview updates, sample flag clears */
  await page.focus("#f_fullName");
  await page.keyboard.down("Control"); await page.keyboard.press("a"); await page.keyboard.up("Control");
  await page.type("#f_fullName", "Chidi Eze");
  await sleep(400);
  doc = await page.$eval("#cvDoc", el => el.textContent);
  ok("edit updates preview", doc.includes("Chidi Eze"));
  ok("sample banner clears on name edit", await page.$eval("#sampleBanner", el => el.hidden));

  /* Persistence across reload */
  await sleep(600);
  await page.reload({ waitUntil: "networkidle0" });
  await sleep(500);
  doc = await page.$eval("#cvDoc", el => el.textContent);
  ok("persists across reload", doc.includes("Chidi Eze"));

  /* Templates */
  for (const t of ["classic", "minimal", "bold", "duo", "creative", "modern"]) {
    await page.click(`#templatePicker button[data-template="${t}"]`);
    await sleep(300);
    ok("template " + t, await page.$eval(".cv-page", (el, tt) => el.className.includes("tpl-" + tt), t));
  }
  await page.click('#templatePicker button[data-template="classic"]');
  await sleep(300);
  await (await page.$("#cvDoc")).screenshot({ path: path.join(__dirname, "test-screenshot-classic.png") });
  await page.click('#templatePicker button[data-template="creative"]');
  await sleep(300);
  await (await page.$("#cvDoc")).screenshot({ path: path.join(__dirname, "test-screenshot-creative.png") });
  await page.click('#templatePicker button[data-template="duo"]');
  await sleep(300);
  await (await page.$("#cvDoc")).screenshot({ path: path.join(__dirname, "test-screenshot-duo.png") });
  await page.click('#templatePicker button[data-template="modern"]');
  await sleep(300);

  /* Six template buttons + five font buttons */
  ok("six template options", await page.$$eval("#templatePicker button", els => els.length) === 6);
  ok("five font options", await page.$$eval("#fontPicker button", els => els.length) === 5);
  const fontBefore = await page.$eval(".cv-page", el => getComputedStyle(el).fontFamily);
  await page.click('#fontPicker button[data-font="serif"]');
  await sleep(300);
  const fontSerif = await page.$eval(".cv-page", el => getComputedStyle(el).fontFamily);
  ok("serif font applies (" + fontSerif + ")", /Georgia/.test(fontSerif) && fontSerif !== fontBefore);
  await page.click('#fontPicker button[data-font="elegant"]');
  await sleep(300);
  ok("elegant font applies", /Palatino/.test(await page.$eval(".cv-page",
    el => getComputedStyle(el).fontFamily)));
  await page.click('#fontPicker button[data-font="auto"]');
  await sleep(300);
  ok("auto font restores template face",
    await page.$eval(".cv-page", el => getComputedStyle(el).fontFamily) === fontBefore);

  /* Custom SVG icons everywhere, zero emoji in rendered DOM */
  const iconCount = await page.$$eval("svg.ic", els => els.length);
  ok("svg icons rendered (" + iconCount + ")", iconCount >= 40);
  const emojiHits = await page.evaluate(() => {
    const re = /[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF]/u;
    const texts = [document.body.innerText, document.title];
    document.querySelectorAll("[placeholder],[aria-label],[title]").forEach(el => {
      texts.push(el.getAttribute("placeholder") || "", el.getAttribute("aria-label") || "",
        el.getAttribute("title") || "");
    });
    return texts.filter(t => re.test(t)).map(t => t.slice(0, 40));
  });
  ok("zero emoji in DOM" + (emojiHits.length ? ": " + emojiHits.join(" | ") : ""),
    emojiHits.length === 0);

  /* Add skill via tag input */
  await page.type("#skillInput", "Public speaking");
  await page.keyboard.press("Enter");
  await sleep(300);
  doc = await page.$eval("#cvDoc", el => el.textContent);
  ok("skill added to preview", doc.includes("Public speaking"));

  /* Add + reorder + delete experience */
  const jobsBefore = await page.$$eval("#experienceList .entry", els => els.length);
  await page.click('[data-add="experience"]');
  await sleep(300);
  ok("experience added", await page.$$eval("#experienceList .entry", els => els.length) === jobsBefore + 1);
  await page.click('#experienceList [data-move="1"][data-idx="0"]');
  await sleep(300);
  const firstJob = await page.$eval('#experienceList .entry input[data-key="role"]', el => el.value);
  ok("reorder moves job down", firstJob === "Customer Service Representative");
  await page.click('#experienceList [data-del="experience"][data-idx="0"]');
  await sleep(300);
  ok("experience deleted", await page.$$eval("#experienceList .entry", els => els.length) === jobsBefore);

  /* Multiple CVs: new blank, duplicate, switch back */
  await page.click("#btnNew");
  await sleep(400);
  ok("new blank CV", await page.$eval("#f_fullName", el => el.value === ""));
  ok("blank completeness low", await page.$eval("#meterText",
    el => parseInt(el.textContent.match(/(\d+)%/)[1], 10) < 30));
  await page.type("#f_fullName", "Fatima Bello");
  await sleep(300);
  await page.click("#btnDuplicate");
  await sleep(400);
  const optCount = await page.$$eval("#cvSelect option", els => els.length);
  ok("duplicate creates copy", optCount === 3);
  ok("copy label", await page.$eval("#cvLabel", el => el.value.includes("(copy)")));
  await page.select("#cvSelect", await page.$eval("#cvSelect option", el => el.value));
  await sleep(400);
  doc = await page.$eval("#cvDoc", el => el.textContent);
  ok("switch back to first CV", doc.includes("Chidi Eze"));

  /* JSON export shape (via localStorage state) + import validation in page */
  const importOk = await page.evaluate(() => {
    const H = window.CVHelpers;
    const bad = H.validateImport({ nope: true });
    const good = H.validateImport({ cv: { personal: { fullName: "Import Test" } } });
    return bad === null && good && good.personal.fullName === "Import Test";
  });
  ok("import validation in browser", importOk);

  /* Summary hint */
  await page.focus("#f_summary");
  await page.keyboard.down("Control"); await page.keyboard.press("a"); await page.keyboard.up("Control");
  await page.type("#f_summary", "Short.");
  await sleep(300);
  ok("summary hint short", await page.$eval("#summaryHint", el => el.textContent.includes("1 words")));

  /* Print CSS: chrome hidden, doc visible */
  await page.emulateMediaType("print");
  await sleep(200);
  ok("print hides header", await page.$eval(".app-header",
    el => getComputedStyle(el).display === "none"));
  ok("print hides editor", await page.$eval(".editor",
    el => getComputedStyle(el).display === "none"));
  ok("print shows doc", await page.$eval(".cv-page",
    el => getComputedStyle(el).display !== "none"));
  await page.emulateMediaType("screen");

  /* Mobile 360px: no horizontal overflow, tabs work, tap targets */
  await page.setViewport({ width: 360, height: 740 });
  await page.reload({ waitUntil: "networkidle0" });
  await sleep(600);
  const overflow = await page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok("no horizontal overflow at 360px (diff " + overflow + ")", overflow <= 0);
  await page.click("#tabPreview");
  await sleep(400);
  ok("preview tab shows doc", await page.$eval("#previewPane",
    el => getComputedStyle(el).display !== "none"));
  const overflow2 = await page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok("no overflow in preview tab (diff " + overflow2 + ")", overflow2 <= 0);
  await page.screenshot({ path: path.join(__dirname, "test-screenshot-mobile.png") });
  await page.click("#tabEdit");
  await sleep(300);
  const smallTargets = await page.evaluate(() => {
    const els = [...document.querySelectorAll("button, select, input[type=text], .btn")]
      .filter(el => el.offsetParent !== null);
    return els.filter(el => el.getBoundingClientRect().height < 40)
      .map(el => (el.id || el.textContent || el.tagName).trim().slice(0, 30));
  });
  ok("tap targets >=40px" + (smallTargets.length ? " (small: " + smallTargets.join(", ") + ")" : ""),
    smallTargets.length === 0);

  ok("zero console/page errors" + (errors.length ? ": " + errors.join(" | ") : ""),
    errors.length === 0);

  await browser.close();
  server.close();
  console.log("\n" + pass + "/" + (pass + fail) + " browser tests passed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
