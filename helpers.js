/* CV Naija — pure helpers (UMD: browser + Node tests) */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CVHelpers = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function str(v) { return v == null ? "" : String(v); }
  function trim(v) { return str(v).trim(); }

  function esc(s) {
    return str(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* "2023-01" -> {y:2023, m:1} or null. Accepts "2023" too (m=1). */
  function parseMonth(v) {
    var s = trim(v);
    var m = /^(\d{4})(?:-(\d{1,2}))?$/.exec(s);
    if (!m) return null;
    var y = parseInt(m[1], 10);
    var mo = m[2] ? parseInt(m[2], 10) : 1;
    if (y < 1950 || y > 2100 || mo < 1 || mo > 12) return null;
    return { y: y, m: mo };
  }

  /* "2023-01" -> "Jan 2023"; invalid -> "" */
  function fmtMonth(v) {
    var p = parseMonth(v);
    return p ? MONTHS[p.m - 1] + " " + p.y : "";
  }

  /* "Jan 2023 – Present" / "Jan 2023 – Jun 2024" / "Jan 2023" / "" */
  function fmtDateRange(start, end, current) {
    var a = fmtMonth(start);
    var b = current ? "Present" : fmtMonth(end);
    if (a && b) return a + " – " + b;
    return a || b || "";
  }

  /* Whole months between start and end (inclusive-ish: Jan 2023–Jan 2024 = 12).
     current=true uses `now` ({y,m} or Date). Invalid/reversed -> 0. */
  function durationMonths(start, end, current, now) {
    var a = parseMonth(start);
    if (!a) return 0;
    var b;
    if (current) {
      if (now instanceof Date) b = { y: now.getFullYear(), m: now.getMonth() + 1 };
      else if (now && now.y) b = now;
      else { var d = new Date(); b = { y: d.getFullYear(), m: d.getMonth() + 1 }; }
    } else {
      b = parseMonth(end);
      if (!b) return 0;
    }
    var months = (b.y - a.y) * 12 + (b.m - a.m);
    return months > 0 ? months : 0;
  }

  /* 0 -> "" ; 5 -> "5 mos" ; 12 -> "1 yr" ; 27 -> "2 yrs 3 mos" */
  function durationLabel(months) {
    months = Math.floor(Number(months) || 0);
    if (months <= 0) return "";
    var y = Math.floor(months / 12), m = months % 12;
    var parts = [];
    if (y) parts.push(y + (y === 1 ? " yr" : " yrs"));
    if (m) parts.push(m + (m === 1 ? " mo" : " mos"));
    return parts.join(" ");
  }

  /* Textarea bullets -> clean array. Strips leading •, -, *, numbers. */
  function parseBullets(text) {
    return str(text).split(/\r?\n/).map(function (line) {
      return line.replace(/^\s*(?:[•\-*–]|\d+[.)])\s+/, "").trim();
    }).filter(function (line) { return line.length > 0; });
  }

  function wordCount(text) {
    var t = trim(text);
    return t ? t.split(/\s+/).length : 0;
  }

  /* Summary guidance: aim 40–80 words. */
  function summaryHint(text) {
    var words = wordCount(text), chars = trim(text).length;
    var level, message;
    if (words === 0) { level = "empty"; message = "Add 2–3 sentences: your role, years of experience, and strongest result."; }
    else if (words < 25) { level = "short"; message = "A bit short — aim for 40–80 words with a concrete achievement."; }
    else if (words <= 90) { level = "good"; message = "Good length. Keep it specific to the job you're applying for."; }
    else { level = "long"; message = "Quite long — trim towards 40–80 words; recruiters skim."; }
    return { words: words, chars: chars, level: level, message: message };
  }

  /* "Adaeze Okafor" -> "adaeze-okafor-cv" (PDF/JSON filename) */
  function slugify(name) {
    var s = trim(name).toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    return (s || "my") + "-cv";
  }

  /* Ensure a link has a scheme for href use; display text unchanged. */
  function linkHref(v) {
    var s = trim(v);
    if (!s) return "";
    if (/^https?:\/\//i.test(s)) return s;
    if (/^mailto:/i.test(s)) return s;
    return "https://" + s.replace(/^\/+/, "");
  }

  /* Reorder: returns a NEW array with item moved by dir (-1/+1), clamped. */
  function moveItem(arr, idx, dir) {
    var a = (arr || []).slice();
    var j = idx + dir;
    if (idx < 0 || idx >= a.length || j < 0 || j >= a.length) return a;
    var t = a[idx]; a[idx] = a[j]; a[j] = t;
    return a;
  }

  function uid() {
    return "id" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  var NYSC_LABELS = {
    "completed": "NYSC completed",
    "exempted": "NYSC exempted",
    "in-progress": "NYSC in progress"
  };
  function nyscLabel(status, details) {
    var base = NYSC_LABELS[trim(status)] || "";
    if (!base) return "";
    var d = trim(details);
    return d ? base + " — " + d : base;
  }

  /* Completeness: weighted checklist -> {percent, done, total, tips[]}
     Tips are the missing items, most valuable first. */
  function completeness(cv) {
    cv = cv || {};
    var p = cv.personal || {};
    var exp = Array.isArray(cv.experience) ? cv.experience : [];
    var edu = Array.isArray(cv.education) ? cv.education : [];
    var skills = Array.isArray(cv.skills) ? cv.skills : [];
    var checks = [
      { ok: !!trim(p.fullName), tip: "Add your full name" },
      { ok: !!trim(p.title), tip: "Add your job title / role" },
      { ok: !!trim(p.phone), tip: "Add a phone number recruiters can reach" },
      { ok: !!trim(p.email), tip: "Add your email address" },
      { ok: !!trim(p.location), tip: "Add your location (city, state)" },
      { ok: wordCount(cv.summary) >= 25, tip: "Write a professional summary (40–80 words)" },
      { ok: exp.some(function (e) { return trim(e.role) && trim(e.company); }),
        tip: "Add at least one work experience entry" },
      { ok: exp.some(function (e) { return parseBullets(e.bullets).length >= 2; }),
        tip: "Add bullet points with results under a role (numbers help)" },
      { ok: edu.some(function (e) { return trim(e.school) && trim(e.qualification); }),
        tip: "Add your education" },
      { ok: skills.length >= 3, tip: "List at least 3 skills" },
      { ok: skills.length >= 6, tip: "Aim for 6+ skills matched to the job advert" },
      { ok: !!(trim(p.linkedin) || trim(p.portfolio)),
        tip: "Add a LinkedIn or portfolio link (optional but helps)" }
    ];
    var done = checks.filter(function (c) { return c.ok; }).length;
    return {
      percent: Math.round(done / checks.length * 100),
      done: done, total: checks.length,
      tips: checks.filter(function (c) { return !c.ok; })
        .map(function (c) { return c.tip; })
    };
  }

  /* ---- Import validation / normalisation ---- */
  function cleanEntry(e, fields) {
    var out = { id: uid() };
    fields.forEach(function (f) {
      out[f] = typeof (e || {})[f] === "boolean" ? e[f] : str((e || {})[f]);
    });
    return out;
  }
  function cleanList(v, fields) {
    if (!Array.isArray(v)) return [];
    return v.filter(function (e) { return e && typeof e === "object"; })
      .map(function (e) { return cleanEntry(e, fields); });
  }

  var TEMPLATES = ["modern", "classic", "minimal", "bold", "duo", "creative"];

  /* Document font stacks. "auto" = each template's own default face. */
  var FONTS = {
    auto: null,
    sans: '"Segoe UI", system-ui, -apple-system, Roboto, "Helvetica Neue", Arial, sans-serif',
    serif: 'Georgia, "Times New Roman", Times, serif',
    humanist: '"Trebuchet MS", "Segoe UI", Verdana, system-ui, sans-serif',
    elegant: '"Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif'
  };
  var FONT_NAMES = Object.keys(FONTS);
  function fontStack(name) {
    return Object.prototype.hasOwnProperty.call(FONTS, name) ? FONTS[name] : null;
  }

  /* Accepts an exported CV object (or {cv: ...} wrapper). Returns a clean
     CV or null if it doesn't look like one. Photo kept only if a data URL. */
  function validateImport(obj) {
    if (!obj || typeof obj !== "object") return null;
    if (obj.cv && typeof obj.cv === "object") obj = obj.cv;
    var p = obj.personal;
    if (!p || typeof p !== "object" || !trim(p.fullName)) return null;
    var photo = str(p.photo);
    if (!/^data:image\/(png|jpeg|jpg|webp);base64,/.test(photo) || photo.length > 1500000) photo = "";
    return {
      id: uid(),
      label: trim(obj.label) || (trim(p.fullName) + " CV"),
      template: TEMPLATES.indexOf(obj.template) >= 0 ? obj.template : "modern",
      font: FONT_NAMES.indexOf(obj.font) >= 0 ? obj.font : "auto",
      accent: /^#[0-9a-fA-F]{6}$/.test(str(obj.accent)) ? obj.accent : "#0b6e4f",
      sample: false,
      personal: {
        fullName: str(p.fullName), title: str(p.title), phone: str(p.phone),
        email: str(p.email), location: str(p.location),
        linkedin: str(p.linkedin), portfolio: str(p.portfolio), photo: photo
      },
      summary: str(obj.summary),
      experience: cleanList(obj.experience,
        ["role", "company", "location", "start", "end", "current", "bullets"]),
      education: cleanList(obj.education,
        ["school", "qualification", "location", "start", "end", "current", "grade"]),
      skills: Array.isArray(obj.skills)
        ? obj.skills.map(trim).filter(Boolean).slice(0, 60) : [],
      languages: cleanList(obj.languages, ["name", "level"]),
      certifications: cleanList(obj.certifications, ["name", "issuer", "year"]),
      nysc: {
        status: NYSC_LABELS[trim((obj.nysc || {}).status)] ? trim(obj.nysc.status) : "",
        details: str((obj.nysc || {}).details)
      },
      referencesMode: obj.referencesMode === "list" ? "list" : "on-request",
      references: cleanList(obj.references, ["name", "role", "contact"]),
      hobbies: str(obj.hobbies)
    };
  }

  return {
    MONTHS: MONTHS, TEMPLATES: TEMPLATES, FONTS: FONTS, FONT_NAMES: FONT_NAMES,
    fontStack: fontStack,
    esc: esc, trim: trim, parseMonth: parseMonth, fmtMonth: fmtMonth,
    fmtDateRange: fmtDateRange, durationMonths: durationMonths,
    durationLabel: durationLabel, parseBullets: parseBullets,
    wordCount: wordCount, summaryHint: summaryHint, slugify: slugify,
    linkHref: linkHref, moveItem: moveItem, uid: uid,
    nyscLabel: nyscLabel, completeness: completeness,
    validateImport: validateImport
  };
});
