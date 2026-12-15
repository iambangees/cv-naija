/* CV Naija — unit tests for helpers.js */
const H = require("./site/helpers.js");
const IC = require("./site/icons.js");
const fs = require("fs");
let pass = 0, fail = 0;
function ok(name, cond) {
  if (cond) { pass++; console.log("PASS —", name); }
  else { fail++; console.log("FAIL —", name); }
}
function eq(name, got, want) {
  ok(name + " (got " + JSON.stringify(got) + ")", got === want);
}

/* Dates */
eq("fmtMonth Jan", H.fmtMonth("2023-01"), "Jan 2023");
eq("fmtMonth Dec", H.fmtMonth("2019-12"), "Dec 2019");
eq("fmtMonth year only", H.fmtMonth("2020"), "Jan 2020");
eq("fmtMonth invalid", H.fmtMonth("hello"), "");
eq("fmtMonth bad month", H.fmtMonth("2023-13"), "");
eq("range present", H.fmtDateRange("2023-01", "", true), "Jan 2023 – Present");
eq("range closed", H.fmtDateRange("2020-06", "2022-02", false), "Jun 2020 – Feb 2022");
eq("range start only", H.fmtDateRange("2023-01", "", false), "Jan 2023");
eq("range empty", H.fmtDateRange("", "", false), "");

/* Duration */
eq("duration 1yr", H.durationMonths("2023-01", "2024-01", false), 12);
eq("duration 20mo", H.durationMonths("2020-06", "2022-02", false), 20);
eq("duration current", H.durationMonths("2024-01", "", true, { y: 2025, m: 7 }), 18);
eq("duration reversed", H.durationMonths("2024-01", "2023-01", false), 0);
eq("duration invalid", H.durationMonths("", "2024-01", false), 0);
eq("label 0", H.durationLabel(0), "");
eq("label 1mo", H.durationLabel(1), "1 mo");
eq("label 5mos", H.durationLabel(5), "5 mos");
eq("label 1yr", H.durationLabel(12), "1 yr");
eq("label 2y3m", H.durationLabel(27), "2 yrs 3 mos");
eq("label exact yrs", H.durationLabel(24), "2 yrs");

/* Bullets */
const b = H.parseBullets("• First point\n- Second point\n* Third\n\n  \n1. Fourth\nPlain line");
eq("bullets count", b.length, 5);
eq("bullets strip bullet", b[0], "First point");
eq("bullets strip dash", b[1], "Second point");
eq("bullets strip number", b[3], "Fourth");
eq("bullets empty", H.parseBullets("").length, 0);
eq("bullets null", H.parseBullets(null).length, 0);

/* Words + summary hint */
eq("wordCount", H.wordCount("  one two   three "), 3);
eq("wordCount empty", H.wordCount(""), 0);
eq("hint empty", H.summaryHint("").level, "empty");
eq("hint short", H.summaryHint("I am a hard worker.").level, "short");
eq("hint good", H.summaryHint("word ".repeat(50)).level, "good");
eq("hint long", H.summaryHint("word ".repeat(120)).level, "long");
eq("hint words", H.summaryHint("one two three").words, 3);

/* Slugify */
eq("slug basic", H.slugify("Adaeze Okafor"), "adaeze-okafor-cv");
eq("slug punctuation", H.slugify("Mary-Jane  O'Brien!"), "mary-jane-o-brien-cv");
eq("slug empty", H.slugify(""), "my-cv");
eq("slug accents", H.slugify("Adéwálé"), "adewale-cv");

/* Links + esc */
eq("href bare", H.linkHref("linkedin.com/in/x"), "https://linkedin.com/in/x");
eq("href https kept", H.linkHref("https://example.com"), "https://example.com");
eq("href empty", H.linkHref(""), "");
eq("esc", H.esc('<a href="x">&\''), "&lt;a href=&quot;x&quot;&gt;&amp;&#39;");

/* Reorder */
const arr = ["a", "b", "c"];
eq("move down", H.moveItem(arr, 0, 1).join(""), "bac");
eq("move up", H.moveItem(arr, 2, -1).join(""), "acb");
eq("move clamped top", H.moveItem(arr, 0, -1).join(""), "abc");
eq("move clamped bottom", H.moveItem(arr, 2, 1).join(""), "abc");
eq("move no mutate", arr.join(""), "abc");

/* NYSC */
eq("nysc completed", H.nyscLabel("completed", "2020 Batch A, Lagos"),
  "NYSC completed — 2020 Batch A, Lagos");
eq("nysc exempted bare", H.nyscLabel("exempted", ""), "NYSC exempted");
eq("nysc none", H.nyscLabel("", "anything"), "");
eq("nysc bogus", H.nyscLabel("done", ""), "");

/* Completeness */
const empty = H.completeness({});
eq("complete empty 0%", empty.percent, 0);
ok("complete empty has tips", empty.tips.length === empty.total);
const full = H.completeness({
  personal: { fullName: "A B", title: "Dev", phone: "0803", email: "a@b.c",
    location: "Lagos", linkedin: "linkedin.com/in/ab" },
  summary: "word ".repeat(40),
  experience: [{ role: "Dev", company: "X", bullets: "Did a\nDid b" }],
  education: [{ school: "UNILAG", qualification: "B.Sc." }],
  skills: ["a", "b", "c", "d", "e", "f"]
});
eq("complete full 100%", full.percent, 100);
eq("complete full no tips", full.tips.length, 0);
const partial = H.completeness({ personal: { fullName: "A B" } });
ok("complete partial between", partial.percent > 0 && partial.percent < 100);
ok("complete tip mentions title", partial.tips.some(t => /title/i.test(t)));

/* Import validation */
eq("import null", H.validateImport(null), null);
eq("import junk", H.validateImport({ hello: 1 }), null);
eq("import no name", H.validateImport({ personal: {} }), null);
const imp = H.validateImport({ app: "cv-naija", cv: {
  label: "Test", template: "classic", accent: "#123abc",
  personal: { fullName: "Test User", email: "t@example.com",
    photo: "javascript:alert(1)" },
  summary: "Hi", skills: [" Excel ", "", "SQL"],
  experience: [{ role: "Dev", company: "X", current: true, bullets: "a\nb", evil: "x" }],
  nysc: { status: "completed", details: "2021" },
  referencesMode: "list",
  references: [{ name: "Ref", role: "Boss", contact: "0803" }]
}});
ok("import ok", !!imp);
eq("import template kept", imp.template, "classic");
eq("import accent kept", imp.accent, "#123abc");
eq("import bad photo dropped", imp.personal.photo, "");
eq("import skills cleaned", imp.skills.join(","), "Excel,SQL");
eq("import current bool kept", imp.experience[0].current, true);
ok("import strips unknown fields", !("evil" in imp.experience[0]));
eq("import nysc kept", imp.nysc.status, "completed");
eq("import ref mode kept", imp.referencesMode, "list");
const imp2 = H.validateImport({ personal: { fullName: "X" }, template: "nope", accent: "red" });
eq("import bad template defaults", imp2.template, "modern");
eq("import bad accent defaults", imp2.accent, "#0b6e4f");
eq("import label defaults", imp2.label, "X CV");

/* Templates + fonts */
eq("six templates", H.TEMPLATES.length, 6);
ok("duo + creative present", H.TEMPLATES.includes("duo") && H.TEMPLATES.includes("creative"));
eq("font stacks", H.FONT_NAMES.length, 5);
ok("sans stack", /Segoe UI/.test(H.fontStack("sans")));
ok("serif stack", /Georgia/.test(H.fontStack("serif")));
ok("humanist stack", /Trebuchet/.test(H.fontStack("humanist")));
ok("elegant stack", /Palatino/.test(H.fontStack("elegant")));
eq("auto font is null", H.fontStack("auto"), null);
eq("bogus font is null", H.fontStack("comic"), null);
const impFont = H.validateImport({ personal: { fullName: "F" }, template: "creative", font: "elegant" });
eq("import creative kept", impFont.template, "creative");
eq("import font kept", impFont.font, "elegant");
eq("import duo kept", H.validateImport({ personal: { fullName: "F" }, template: "duo" }).template, "duo");
eq("import bad font defaults auto",
  H.validateImport({ personal: { fullName: "F" }, font: "wingdings" }).font, "auto");

/* Icon registry: coverage + zero emoji */
const iconNames = Object.keys(IC.ICONS);
ok("icon registry size >= 30 (" + iconNames.length + ")", iconNames.length >= 30);
const emojiRe = /[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF]/u;
ok("no emoji in icon markup", iconNames.every(n => !emojiRe.test(IC.ICONS[n])));
ok("icon() renders svg", IC.icon("trash", 18).startsWith('<svg class="ic"'));
ok("icon() currentColor stroke", IC.icon("user").includes('stroke="currentColor"'));
ok("icon() fallback", IC.icon("nope").includes(IC.ICONS.info));
/* every data-icon used in index.html + icon() call in app.js exists */
const html = fs.readFileSync("./site/index.html", "utf8");
const appJs = fs.readFileSync("./site/app.js", "utf8");
const used = new Set([...html.matchAll(/data-icon="([A-Za-z]+)"/g)].map(m => m[1]));
[...appJs.matchAll(/icon\("([A-Za-z]+)"/g)].forEach(m => used.add(m[1]));
const missing = [...used].filter(n => !IC.ICONS[n]);
ok("all used icons registered" + (missing.length ? " (missing: " + missing.join(",") + ")" : ""),
  missing.length === 0);
ok("no emoji in index.html", !emojiRe.test(html));
ok("no emoji in app.js", !emojiRe.test(appJs));
ok("no emoji in style.css", !emojiRe.test(fs.readFileSync("./site/style.css", "utf8")));

console.log("\n" + pass + "/" + (pass + fail) + " unit tests passed");
process.exit(fail ? 1 : 0);
