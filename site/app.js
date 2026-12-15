/* CV Naija — app logic. All data stays in localStorage on this device. */
(function () {
  "use strict";
  var H = window.CVHelpers;
  var IC = window.CVIcons;
  var icon = function (n, sz) { return IC.icon(n, sz || 18); };
  var STORE_KEY = "cv-naija-v1";
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Sample + blank CVs ---------- */
  function sampleCV() {
    return {
      id: H.uid(), label: "SAMPLE — Adaeze Okafor (edit me)",
      template: "modern", font: "auto", accent: "#7c3aed", sample: true,
      personal: {
        fullName: "Adaeze Okafor", title: "Customer Support Specialist",
        phone: "0803 555 0142", email: "adaeze.okafor@example.com",
        location: "Ikeja, Lagos", linkedin: "linkedin.com/in/adaeze-okafor",
        portfolio: "", photo: ""
      },
      summary: "Customer support specialist with 4 years' experience in fintech and " +
        "e-commerce, handling 80+ tickets daily across phone, email and WhatsApp. " +
        "Known for calm problem-solving and clear communication; raised first-response " +
        "satisfaction from 82% to 94% at my current role.",
      experience: [
        { id: H.uid(), role: "Customer Support Specialist", company: "PayNest Fintech",
          location: "Lekki, Lagos", start: "2022-03", end: "", current: true,
          bullets: "Resolve 80+ customer tickets daily via phone, email and WhatsApp with 94% satisfaction\n" +
            "Trained 6 new support agents on product knowledge and ticket handling\n" +
            "Flagged a recurring failed-transfer bug; fix cut related complaints by 40%" },
        { id: H.uid(), role: "Customer Service Representative", company: "ShopDirect NG",
          location: "Ikeja, Lagos", start: "2020-06", end: "2022-02", current: false,
          bullets: "Handled order, delivery and refund enquiries for an online store\n" +
            "Kept average response time under 15 minutes during peak sales periods" }
      ],
      education: [
        { id: H.uid(), school: "University of Lagos", qualification: "B.Sc. Mass Communication",
          location: "Akoka, Lagos", start: "2015-09", end: "2019-07", current: false,
          grade: "Second Class Upper" }
      ],
      skills: ["Customer support", "Zendesk", "WhatsApp Business", "Conflict resolution",
        "Data entry", "Microsoft Excel", "CRM tools", "Team training"],
      languages: [
        { id: H.uid(), name: "English", level: "Fluent" },
        { id: H.uid(), name: "Igbo", level: "Native" },
        { id: H.uid(), name: "Nigerian Pidgin", level: "Fluent" }
      ],
      certifications: [
        { id: H.uid(), name: "Customer Service Excellence", issuer: "Alison", year: "2023" }
      ],
      nysc: { status: "completed", details: "2020 Batch A, Lagos" },
      referencesMode: "on-request", references: [],
      hobbies: "Community volunteering, reading, football"
    };
  }

  function blankCV() {
    return {
      id: H.uid(), label: "My CV", template: "modern", font: "auto", accent: "#7c3aed", sample: false,
      personal: { fullName: "", title: "", phone: "", email: "", location: "",
        linkedin: "", portfolio: "", photo: "" },
      summary: "", experience: [], education: [], skills: [], languages: [],
      certifications: [], nysc: { status: "", details: "" },
      referencesMode: "on-request", references: [], hobbies: ""
    };
  }

  var ENTRY_FACTORIES = {
    experience: function () { return { id: H.uid(), role: "", company: "", location: "",
      start: "", end: "", current: false, bullets: "" }; },
    education: function () { return { id: H.uid(), school: "", qualification: "",
      location: "", start: "", end: "", current: false, grade: "" }; },
    languages: function () { return { id: H.uid(), name: "", level: "Fluent" }; },
    certifications: function () { return { id: H.uid(), name: "", issuer: "", year: "" }; },
    references: function () { return { id: H.uid(), name: "", role: "", contact: "" }; }
  };

  /* ---------- State ---------- */
  var state = load();
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && Array.isArray(s.cvs) && s.cvs.length) {
          if (!s.cvs.some(function (c) { return c.id === s.activeId; })) s.activeId = s.cvs[0].id;
          return s;
        }
      }
    } catch (e) { /* corrupted storage -> start fresh with sample */ }
    var sample = sampleCV();
    return { cvs: [sample], activeId: sample.id };
  }
  function cv() {
    return state.cvs.filter(function (c) { return c.id === state.activeId; })[0] || state.cvs[0];
  }
  var saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(state));
        $("savedNote").innerHTML = icon("check", 15) + "Saved on this device";
      } catch (e) {
        $("savedNote").innerHTML = icon("alert", 15) + "Couldn't save — storage full? Export JSON as backup.";
      }
    }, 250);
  }
  function touch() { save(); renderPreview(); renderMeter(); }

  /* ---------- Editor rendering ---------- */
  function field(label, attrs, value, span2) {
    return '<label class="field' + (span2 ? " span2" : "") + '"><span>' + label + "</span>" +
      "<input " + attrs + ' value="' + H.esc(value) + '"></label>';
  }
  function entryTools(list, idx, total) {
    return '<div class="entry-tools">' +
      '<button type="button" data-move="-1" data-list="' + list + '" data-idx="' + idx + '"' +
        (idx === 0 ? " disabled" : "") + ' aria-label="Move up" title="Move up">' + icon("chevronUp", 19) + "</button>" +
      '<button type="button" data-move="1" data-list="' + list + '" data-idx="' + idx + '"' +
        (idx === total - 1 ? " disabled" : "") + ' aria-label="Move down" title="Move down">' + icon("chevronDown", 19) + "</button>" +
      '<button type="button" class="del" data-del="' + list + '" data-idx="' + idx +
        '" aria-label="Delete entry" title="Delete entry">' + icon("trash", 18) + "</button></div>";
  }
  function bindAttrs(list, idx, key) {
    return 'data-list="' + list + '" data-idx="' + idx + '" data-key="' + key + '"';
  }

  function renderExperience() {
    var list = cv().experience;
    $("experienceList").innerHTML = list.map(function (e, i) {
      return '<div class="entry"><div class="entry-head"><strong>Job ' + (i + 1) +
        (e.role ? " — " + H.esc(e.role) : "") + "</strong>" +
        entryTools("experience", i, list.length) + "</div>" +
        '<div class="grid2">' +
        field("Job title", 'type="text" ' + bindAttrs("experience", i, "role") + ' placeholder="e.g. Sales Executive"', e.role) +
        field("Company", 'type="text" ' + bindAttrs("experience", i, "company") + ' placeholder="e.g. Dangote Cement"', e.company) +
        field("Location", 'type="text" ' + bindAttrs("experience", i, "location") + ' placeholder="e.g. Abuja"', e.location) +
        '<span></span>' +
        field("Start", 'type="month" ' + bindAttrs("experience", i, "start"), e.start) +
        field("End", 'type="month" ' + bindAttrs("experience", i, "end") + (e.current ? " disabled" : ""), e.end) +
        "</div>" +
        '<label class="check-row"><input type="checkbox" ' + bindAttrs("experience", i, "current") +
          (e.current ? " checked" : "") + "> I currently work here</label>" +
        '<label class="field"><span>What you did — one bullet per line, add numbers where you can</span>' +
        '<textarea rows="4" ' + bindAttrs("experience", i, "bullets") +
          ' placeholder="Served 50+ customers daily&#10;Increased sales by 20% in 6 months">' +
          H.esc(e.bullets) + "</textarea></label></div>";
    }).join("") || '<p class="hint hint-ic">' + icon("info", 16) + "<span>" + 'No jobs yet — add your most recent first. NYSC PPA and internships count.</span></p>';
  }

  function renderEducation() {
    var list = cv().education;
    $("educationList").innerHTML = list.map(function (e, i) {
      return '<div class="entry"><div class="entry-head"><strong>Education ' + (i + 1) +
        (e.school ? " — " + H.esc(e.school) : "") + "</strong>" +
        entryTools("education", i, list.length) + "</div>" +
        '<div class="grid2">' +
        field("School / institution", 'type="text" ' + bindAttrs("education", i, "school") + ' placeholder="e.g. University of Ibadan"', e.school, true) +
        field("Qualification", 'type="text" ' + bindAttrs("education", i, "qualification") + ' placeholder="e.g. B.Sc. Economics"', e.qualification) +
        field("Grade (optional)", 'type="text" ' + bindAttrs("education", i, "grade") + ' placeholder="e.g. Second Class Upper"', e.grade) +
        field("Location", 'type="text" ' + bindAttrs("education", i, "location"), e.location) +
        "<span></span>" +
        field("Start", 'type="month" ' + bindAttrs("education", i, "start"), e.start) +
        field("End", 'type="month" ' + bindAttrs("education", i, "end") + (e.current ? " disabled" : ""), e.end) +
        "</div>" +
        '<label class="check-row"><input type="checkbox" ' + bindAttrs("education", i, "current") +
          (e.current ? " checked" : "") + "> Still studying here</label></div>";
    }).join("") || '<p class="hint hint-ic">' + icon("info", 16) + "<span>" + 'No education yet — add your highest qualification first.</span></p>';
  }

  function renderLanguages() {
    var list = cv().languages;
    var levels = ["Native", "Fluent", "Intermediate", "Basic"];
    $("languageList").innerHTML = list.map(function (e, i) {
      return '<div class="entry"><div class="entry-head"><strong>Language ' + (i + 1) + "</strong>" +
        entryTools("languages", i, list.length) + "</div>" +
        '<div class="grid2">' +
        field("Language", 'type="text" ' + bindAttrs("languages", i, "name") + ' placeholder="e.g. Yoruba"', e.name) +
        '<label class="field"><span>Level</span><select ' + bindAttrs("languages", i, "level") + ">" +
          levels.map(function (l) {
            return '<option' + (e.level === l ? " selected" : "") + ">" + l + "</option>";
          }).join("") + "</select></label></div></div>";
    }).join("") || '<p class="hint hint-ic">' + icon("info", 16) + "<span>" + 'English, Pidgin, Hausa, Yoruba, Igbo… add what you speak.</span></p>';
  }

  function renderCertifications() {
    var list = cv().certifications;
    $("certificationList").innerHTML = list.map(function (e, i) {
      return '<div class="entry"><div class="entry-head"><strong>Certification ' + (i + 1) + "</strong>" +
        entryTools("certifications", i, list.length) + "</div>" +
        '<div class="grid2">' +
        field("Certificate", 'type="text" ' + bindAttrs("certifications", i, "name") + ' placeholder="e.g. Google Data Analytics"', e.name, true) +
        field("Issued by", 'type="text" ' + bindAttrs("certifications", i, "issuer") + ' placeholder="e.g. Coursera"', e.issuer) +
        field("Year", 'type="text" inputmode="numeric" ' + bindAttrs("certifications", i, "year") + ' placeholder="2024"', e.year) +
        "</div></div>";
    }).join("") || '<p class="hint hint-ic">' + icon("info", 16) + "<span>" + 'Online courses, professional certs, training — add them here.</span></p>';
  }

  function renderReferences() {
    var c = cv(), list = c.references;
    document.querySelectorAll('input[name="refMode"]').forEach(function (r) {
      r.checked = r.value === c.referencesMode;
    });
    $("referenceList").innerHTML = list.map(function (e, i) {
      return '<div class="entry"><div class="entry-head"><strong>Reference ' + (i + 1) + "</strong>" +
        entryTools("references", i, list.length) + "</div>" +
        '<div class="grid2">' +
        field("Name", 'type="text" ' + bindAttrs("references", i, "name"), e.name) +
        field("Role / company", 'type="text" ' + bindAttrs("references", i, "role"), e.role) +
        field("Phone / email", 'type="text" ' + bindAttrs("references", i, "contact"), e.contact, true) +
        "</div></div>";
    }).join("");
  }

  function renderSkills() {
    $("skillChips").innerHTML = cv().skills.map(function (s, i) {
      return '<span class="chip">' + H.esc(s) +
        '<button type="button" data-skill-del="' + i + '" aria-label="Remove ' + H.esc(s) + '" title="Remove">' + icon("x", 15) + "</button></span>";
    }).join("") || '<span class="hint hint-ic">' + icon("info", 16) + "<span>No skills yet — add your first above.</span></span>";
  }

  function renderEditor() {
    var c = cv(), p = c.personal;
    $("cvSelect").innerHTML = state.cvs.map(function (x) {
      return '<option value="' + x.id + '"' + (x.id === c.id ? " selected" : "") + ">" +
        H.esc(x.label || "Untitled CV") + "</option>";
    }).join("");
    $("cvLabel").value = c.label || "";
    $("accentPicker").value = c.accent || "#7c3aed";
    document.querySelectorAll(".swatch").forEach(function (s) {
      s.setAttribute("aria-pressed",
        s.dataset.accent.toLowerCase() === (c.accent || "").toLowerCase() ? "true" : "false");
    });
    document.querySelectorAll("#templatePicker button").forEach(function (b) {
      b.setAttribute("aria-checked", b.dataset.template === c.template ? "true" : "false");
    });
    document.querySelectorAll("#fontPicker button").forEach(function (b) {
      b.setAttribute("aria-checked",
        b.dataset.font === (c.font || "auto") ? "true" : "false");
    });
    ["fullName", "title", "phone", "email", "location", "linkedin", "portfolio"].forEach(function (k) {
      $("f_" + k).value = p[k] || "";
    });
    $("f_summary").value = c.summary || "";
    $("f_nyscStatus").value = c.nysc.status || "";
    $("f_nyscDetails").value = c.nysc.details || "";
    $("f_hobbies").value = c.hobbies || "";
    var img = $("photoPreview");
    if (p.photo) { img.src = p.photo; img.hidden = false; $("btnRemovePhoto").hidden = false; }
    else { img.removeAttribute("src"); img.hidden = true; $("btnRemovePhoto").hidden = true; }
    $("sampleBanner").hidden = !c.sample;
    $("sampleTag").hidden = !c.sample;
    renderExperience(); renderEducation(); renderLanguages();
    renderCertifications(); renderReferences(); renderSkills();
    renderPreview(); renderMeter(); renderSummaryHint();
  }

  function renderMeter() {
    var m = H.completeness(cv());
    $("meterText").textContent = "CV completeness: " + m.percent + "%" +
      (m.percent >= 100 ? " — ready to send!" : "");
    var spark = $("meterSparkles");
    if (m.percent >= 100) {
      if (spark.hidden) {
        spark.innerHTML = [18, 13, 22, 13, 18].map(function (sz, i) {
          return '<span class="sparkle" style="--d:' + (i * 0.16) + 's">' +
            icon(i % 2 ? "sparkles" : "spark", sz) + "</span>";
        }).join("");
      }
      spark.hidden = false;
    } else { spark.hidden = true; spark.innerHTML = ""; }
    $("meterBar").style.width = m.percent + "%";
    document.querySelector(".meter-wrap").classList.toggle("complete", m.percent >= 100);
    $("meterTips").innerHTML = m.tips.slice(0, 3).map(function (t) {
      return "<li>" + H.esc(t) + "</li>";
    }).join("");
  }
  function renderSummaryHint() {
    var h = H.summaryHint(cv().summary);
    var el = $("summaryHint");
    el.textContent = h.words + " words — " + h.message;
    el.className = "hint " + h.level;
  }

  /* ---------- Preview rendering ---------- */
  function contactItems(c, sep) {
    var p = c.personal, items = [];
    if (H.trim(p.phone)) items.push(H.esc(p.phone));
    if (H.trim(p.email)) items.push('<a href="mailto:' + H.esc(p.email) + '">' + H.esc(p.email) + "</a>");
    if (H.trim(p.location)) items.push(H.esc(p.location));
    if (H.trim(p.linkedin)) items.push('<a href="' + H.esc(H.linkHref(p.linkedin)) + '">' + H.esc(p.linkedin) + "</a>");
    if (H.trim(p.portfolio)) items.push('<a href="' + H.esc(H.linkHref(p.portfolio)) + '">' + H.esc(p.portfolio) + "</a>");
    return items.join(sep);
  }
  function section(title, inner) {
    return inner ? '<div class="cv-section"><h2>' + title + "</h2>" + inner + "</div>" : "";
  }
  function experienceHTML(c) {
    return c.experience.filter(function (e) { return H.trim(e.role) || H.trim(e.company); })
      .map(function (e) {
        var dur = H.durationLabel(H.durationMonths(e.start, e.end, e.current));
        var dates = H.fmtDateRange(e.start, e.end, e.current);
        var bullets = H.parseBullets(e.bullets);
        return '<div class="cv-entry"><div class="cv-entry-head"><div>' +
          '<span class="cv-role">' + H.esc(e.role) + "</span>" +
          (H.trim(e.company) ? ' <span class="cv-org">— ' + H.esc(e.company) +
            (H.trim(e.location) ? ", " + H.esc(e.location) : "") + "</span>" : "") +
          '</div><div class="cv-dates">' + H.esc(dates) +
          (dur ? "<br>(" + dur + ")" : "") + "</div></div>" +
          (bullets.length ? "<ul>" + bullets.map(function (b) {
            return "<li>" + H.esc(b) + "</li>"; }).join("") + "</ul>" : "") +
          "</div>";
      }).join("");
  }
  function educationHTML(c) {
    return c.education.filter(function (e) { return H.trim(e.school) || H.trim(e.qualification); })
      .map(function (e) {
        return '<div class="cv-entry"><div class="cv-entry-head"><div>' +
          '<span class="cv-role">' + H.esc(e.qualification) + "</span>" +
          (H.trim(e.school) ? ' <span class="cv-org">— ' + H.esc(e.school) +
            (H.trim(e.location) ? ", " + H.esc(e.location) : "") + "</span>" : "") +
          (H.trim(e.grade) ? '<div class="cv-org">' + H.esc(e.grade) + "</div>" : "") +
          '</div><div class="cv-dates">' +
          H.esc(H.fmtDateRange(e.start, e.end, e.current)) + "</div></div></div>";
      }).join("");
  }
  function skillsHTML(c) {
    if (!c.skills.length) return "";
    return '<ul class="cv-skills">' + c.skills.map(function (s) {
      return "<li>" + H.esc(s) + "</li>"; }).join("") + "</ul>";
  }
  function languagesHTML(c) {
    var items = c.languages.filter(function (l) { return H.trim(l.name); });
    if (!items.length) return "";
    return '<ul class="cv-skills">' + items.map(function (l) {
      return "<li>" + H.esc(l.name) + (l.level ? " — " + H.esc(l.level) : "") + "</li>";
    }).join("") + "</ul>";
  }
  function certsHTML(c) {
    return c.certifications.filter(function (x) { return H.trim(x.name); })
      .map(function (x) {
        return '<div class="cv-entry"><span class="cv-role">' + H.esc(x.name) + "</span>" +
          (H.trim(x.issuer) ? ' <span class="cv-org">— ' + H.esc(x.issuer) + "</span>" : "") +
          (H.trim(x.year) ? ' <span class="cv-dates">(' + H.esc(x.year) + ")</span>" : "") +
          "</div>";
      }).join("");
  }
  function referencesHTML(c) {
    if (c.referencesMode === "list") {
      var items = c.references.filter(function (r) { return H.trim(r.name); });
      if (items.length) return items.map(function (r) {
        return '<div class="cv-entry"><span class="cv-role">' + H.esc(r.name) + "</span>" +
          (H.trim(r.role) ? ' <span class="cv-org">— ' + H.esc(r.role) + "</span>" : "") +
          (H.trim(r.contact) ? '<div class="cv-org">' + H.esc(r.contact) + "</div>" : "") +
          "</div>";
      }).join("");
    }
    return "<p>References available on request.</p>";
  }
  function nyscHTML(c) {
    var label = H.nyscLabel(c.nysc.status, c.nysc.details);
    return label ? "<p>" + H.esc(label) + "</p>" : "";
  }
  function summaryHTML(c) {
    return H.trim(c.summary) ? "<p>" + H.esc(c.summary) + "</p>" : "";
  }
  function hobbiesHTML(c) {
    return H.trim(c.hobbies) ? "<p>" + H.esc(c.hobbies) + "</p>" : "";
  }
  function photoHTML(c) {
    return c.personal.photo
      ? '<img class="cv-photo" src="' + c.personal.photo + '" alt="">' : "";
  }
  function nameTitle(c) {
    return '<h1 class="cv-name">' + H.esc(c.personal.fullName || "Your Name") + "</h1>" +
      (H.trim(c.personal.title)
        ? '<div class="cv-title">' + H.esc(c.personal.title) + "</div>" : "");
  }

  function renderPreview() {
    var c = cv();
    var mainSections =
      section("Professional Summary", summaryHTML(c)) +
      section("Work Experience", experienceHTML(c)) +
      section("Education", educationHTML(c));
    var extraSections =
      section("Certifications", certsHTML(c)) +
      section("NYSC", nyscHTML(c)) +
      section("Hobbies", hobbiesHTML(c)) +
      section("References", referencesHTML(c));
    var html;
    if (c.template === "modern") {
      var contact = contactItems(c, "</div><div>");
      html = '<div class="cv-page tpl-modern"><aside class="cv-side">' + photoHTML(c) +
        section("Contact", contact
          ? '<div class="cv-contact"><div>' + contact + "</div></div>" : "") +
        section("Skills", skillsHTML(c)) +
        section("Languages", languagesHTML(c)) +
        "</aside><div class=\"cv-main\">" + nameTitle(c) + mainSections + extraSections +
        "</div></div>";
    } else if (c.template === "classic") {
      html = '<div class="cv-page tpl-classic">' + nameTitle(c) +
        '<div class="cv-contact">' + contactItems(c, " &nbsp;|&nbsp; ") + "</div>" +
        mainSections +
        section("Skills", c.skills.length
          ? "<p>" + c.skills.map(H.esc).join(", ") + "</p>" : "") +
        section("Languages", c.languages.filter(function (l) { return H.trim(l.name); }).length
          ? "<p>" + c.languages.filter(function (l) { return H.trim(l.name); })
              .map(function (l) { return H.esc(l.name) + (l.level ? " (" + H.esc(l.level) + ")" : ""); })
              .join(", ") + "</p>" : "") +
        extraSections + "</div>";
    } else if (c.template === "bold") {
      html = '<div class="cv-page tpl-bold"><div class="cv-head">' + photoHTML(c) +
        "<div>" + nameTitle(c) +
        '<div class="cv-contact">' + contactItems(c, " &nbsp;•&nbsp; ") + "</div></div></div>" +
        '<div class="cv-body">' + mainSections +
        section("Skills", skillsHTML(c)) +
        section("Languages", languagesHTML(c)) +
        extraSections + "</div></div>";
    } else if (c.template === "duo") {
      var contactD = contactItems(c, "</div><div>");
      html = '<div class="cv-page tpl-duo"><div class="cv-head">' + photoHTML(c) +
        "<div>" + nameTitle(c) + "</div></div>" +
        '<div class="cv-cols"><aside class="cv-rail">' +
        section("Contact", contactD
          ? '<div class="cv-contact"><div>' + contactD + "</div></div>" : "") +
        section("Skills", skillsHTML(c)) +
        section("Languages", languagesHTML(c)) +
        section("Certifications", certsHTML(c)) +
        '</aside><div class="cv-main">' + mainSections +
        section("NYSC", nyscHTML(c)) +
        section("Hobbies", hobbiesHTML(c)) +
        section("References", referencesHTML(c)) +
        "</div></div></div>";
    } else if (c.template === "creative") {
      var contactC = contactItems(c, "</div><div>");
      html = '<div class="cv-page tpl-creative"><aside class="cv-side">' + photoHTML(c) +
        nameTitle(c) +
        section("Contact", contactC
          ? '<div class="cv-contact"><div>' + contactC + "</div></div>" : "") +
        section("Skills", skillsHTML(c)) +
        section("Languages", languagesHTML(c)) +
        section("Hobbies", hobbiesHTML(c)) +
        '</aside><div class="cv-main">' + mainSections + extraSections +
        "</div></div>";
    } else { /* minimal */
      html = '<div class="cv-page tpl-minimal">' + photoHTML(c) + nameTitle(c) +
        '<div class="cv-contact">' + contactItems(c, " &nbsp;·&nbsp; ") + "</div>" +
        mainSections +
        section("Skills", skillsHTML(c)) +
        section("Languages", languagesHTML(c)) +
        extraSections + "</div>";
    }
    var doc = $("cvDoc");
    doc.style.setProperty("--accent", c.accent || "#7c3aed");
    var stack = H.fontStack(c.font || "auto");
    if (stack) doc.style.setProperty("--doc-font", stack);
    else doc.style.removeProperty("--doc-font");
    doc.innerHTML = html;
    fitPreview();
  }

  /* Scale the 210mm page down to fit the pane (phones especially). */
  function fitPreview() {
    var pane = document.querySelector(".preview-scroll");
    var page = document.querySelector(".cv-page");
    var doc = $("cvDoc");
    if (!pane || !page) return;
    page.style.transform = "none";
    doc.style.height = "auto";
    var pageW = page.offsetWidth, pageH = page.offsetHeight;
    var avail = pane.clientWidth - 32; /* padding */
    if (pageW > avail && avail > 0) {
      var scale = avail / pageW;
      page.style.transformOrigin = "top left";
      page.style.transform = "scale(" + scale + ")";
      doc.style.height = Math.ceil(pageH * scale) + "px";
      doc.style.width = Math.ceil(pageW * scale) + "px";
      doc.style.margin = "0 auto";
    } else {
      doc.style.width = "auto";
    }
  }
  window.addEventListener("resize", fitPreview);

  /* ---------- Events ---------- */
  var LIST_RENDERERS = {
    experience: renderExperience, education: renderEducation,
    languages: renderLanguages, certifications: renderCertifications,
    references: renderReferences
  };

  /* Entry field edits (delegated) */
  $("editorPane").addEventListener("input", function (e) {
    var t = e.target;
    if (!t.dataset || !t.dataset.list) return;
    var entry = cv()[t.dataset.list][Number(t.dataset.idx)];
    if (!entry) return;
    entry[t.dataset.key] = t.type === "checkbox" ? t.checked : t.value;
    if (t.dataset.key === "current") LIST_RENDERERS[t.dataset.list]();
    touch();
  });
  $("editorPane").addEventListener("click", function (e) {
    var t = e.target.closest("button");
    if (!t) return;
    var c = cv();
    if (t.dataset.add) {
      c[t.dataset.add].push(ENTRY_FACTORIES[t.dataset.add]());
      if (t.dataset.add === "references") c.referencesMode = "list";
      LIST_RENDERERS[t.dataset.add](); touch();
    } else if (t.dataset.move) {
      var list = t.dataset.list;
      c[list] = H.moveItem(c[list], Number(t.dataset.idx), Number(t.dataset.move));
      LIST_RENDERERS[list](); touch();
    } else if (t.dataset.del) {
      c[t.dataset.del].splice(Number(t.dataset.idx), 1);
      LIST_RENDERERS[t.dataset.del](); touch();
    } else if (t.dataset.skillDel !== undefined) {
      c.skills.splice(Number(t.dataset.skillDel), 1);
      renderSkills(); touch();
    }
  });

  /* Personal + single fields */
  ["fullName", "title", "phone", "email", "location", "linkedin", "portfolio"]
    .forEach(function (k) {
      $("f_" + k).addEventListener("input", function (e) {
        cv().personal[k] = e.target.value;
        if (k === "fullName" && cv().sample) {
          cv().sample = false;
          $("sampleBanner").hidden = true; $("sampleTag").hidden = true;
        }
        touch();
      });
    });
  $("f_summary").addEventListener("input", function (e) {
    cv().summary = e.target.value; renderSummaryHint(); touch();
  });
  $("f_nyscStatus").addEventListener("change", function (e) {
    cv().nysc.status = e.target.value; touch();
  });
  $("f_nyscDetails").addEventListener("input", function (e) {
    cv().nysc.details = e.target.value; touch();
  });
  $("f_hobbies").addEventListener("input", function (e) {
    cv().hobbies = e.target.value; touch();
  });
  document.querySelectorAll('input[name="refMode"]').forEach(function (r) {
    r.addEventListener("change", function () {
      cv().referencesMode = r.value; touch();
    });
  });

  /* Skills tag input */
  function addSkill() {
    var input = $("skillInput");
    var parts = input.value.split(",").map(H.trim).filter(Boolean);
    parts.forEach(function (s) {
      if (cv().skills.indexOf(s) === -1) cv().skills.push(s);
    });
    input.value = "";
    renderSkills(); touch();
  }
  $("btnAddSkill").addEventListener("click", addSkill);
  $("skillInput").addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); addSkill(); }
  });

  /* Photo upload — downscale client-side, never leaves the device */
  $("photoFile").addEventListener("change", function (e) {
    var file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 480, scale = Math.min(1, max / Math.max(img.width, img.height));
        var canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        var dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        if (dataUrl.length > 900000) {
          alert("That photo is still too large after shrinking — try a smaller one.");
          return;
        }
        cv().personal.photo = dataUrl;
        renderEditor(); save();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
  $("btnRemovePhoto").addEventListener("click", function () {
    cv().personal.photo = ""; renderEditor(); save();
  });

  /* CV management */
  $("cvSelect").addEventListener("change", function (e) {
    state.activeId = e.target.value; renderEditor(); save();
  });
  $("cvLabel").addEventListener("input", function (e) {
    cv().label = e.target.value;
    var opt = $("cvSelect").querySelector('option[value="' + cv().id + '"]');
    if (opt) opt.textContent = e.target.value || "Untitled CV";
    save();
  });
  $("btnNew").addEventListener("click", function () {
    var c = blankCV();
    c.experience.push(ENTRY_FACTORIES.experience());
    c.education.push(ENTRY_FACTORIES.education());
    state.cvs.push(c); state.activeId = c.id;
    renderEditor(); save();
    $("f_fullName").focus();
  });
  $("btnDuplicate").addEventListener("click", function () {
    var copy = JSON.parse(JSON.stringify(cv()));
    copy.id = H.uid();
    copy.label = (copy.label || "My CV") + " (copy)";
    copy.sample = false;
    ["experience", "education", "languages", "certifications", "references"]
      .forEach(function (k) { copy[k].forEach(function (e) { e.id = H.uid(); }); });
    state.cvs.push(copy); state.activeId = copy.id;
    renderEditor(); save();
  });
  $("btnDelete").addEventListener("click", function () {
    if (!confirm('Delete "' + (cv().label || "this CV") + '"? This cannot be undone.')) return;
    state.cvs = state.cvs.filter(function (c) { return c.id !== state.activeId; });
    if (!state.cvs.length) state.cvs.push(blankCV());
    state.activeId = state.cvs[0].id;
    renderEditor(); save();
  });

  /* Template + accent */
  $("templatePicker").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-template]");
    if (!b) return;
    cv().template = b.dataset.template;
    document.querySelectorAll("#templatePicker button").forEach(function (x) {
      x.setAttribute("aria-checked", x === b ? "true" : "false");
    });
    touch();
  });
  $("fontPicker").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-font]");
    if (!b) return;
    cv().font = b.dataset.font;
    document.querySelectorAll("#fontPicker button").forEach(function (x) {
      x.setAttribute("aria-checked", x === b ? "true" : "false");
    });
    touch();
  });
  $("accentPicker").addEventListener("input", function (e) {
    cv().accent = e.target.value;
    document.querySelectorAll(".swatch").forEach(function (s) {
      s.setAttribute("aria-pressed",
        s.dataset.accent.toLowerCase() === e.target.value.toLowerCase() ? "true" : "false");
    });
    touch();
  });
  document.querySelectorAll(".swatch").forEach(function (s) {
    s.addEventListener("click", function () {
      cv().accent = s.dataset.accent;
      $("accentPicker").value = s.dataset.accent;
      document.querySelectorAll(".swatch").forEach(function (x) {
        x.setAttribute("aria-pressed", x === s ? "true" : "false");
      });
      touch();
    });
  });

  /* Print / PDF — title becomes the suggested PDF filename */
  $("btnPrint").addEventListener("click", function () {
    var old = document.title;
    document.title = H.slugify(cv().personal.fullName);
    window.print();
    setTimeout(function () { document.title = old; }, 500);
  });

  /* JSON export / import */
  $("btnExport").addEventListener("click", function () {
    var payload = { app: "cv-naija", version: 1, exportedAt: new Date().toISOString(), cv: cv() };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = H.slugify(cv().personal.fullName) + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  });
  $("importFile").addEventListener("change", function (e) {
    var file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var imported = null;
      try { imported = H.validateImport(JSON.parse(reader.result)); } catch (err) { /* fall through */ }
      if (!imported) {
        alert("That file doesn't look like a CV Naija export. Nothing was changed.");
        return;
      }
      state.cvs.push(imported); state.activeId = imported.id;
      renderEditor(); save();
      alert('Imported "' + imported.label + '".');
    };
    reader.readAsText(file);
  });

  /* Mobile edit/preview tabs */
  function setTab(tab) {
    document.body.dataset.tab = tab;
    $("tabEdit").classList.toggle("active", tab === "edit");
    $("tabPreview").classList.toggle("active", tab === "preview");
    if (tab === "preview") fitPreview();
  }
  $("tabEdit").addEventListener("click", function () { setTab("edit"); });
  $("tabPreview").addEventListener("click", function () { setTab("preview"); });
  document.body.dataset.tab = "edit";

  /* Init */
  IC.hydrate(document);
  renderEditor();
  save();
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    navigator.serviceWorker.register("sw.js").catch(function () { /* offline is a bonus */ });
  }
})();
