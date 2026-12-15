/* CV Naija icon registry — custom SVG icons, zero emoji UI (UMD).
   Same Bangees icon system as the hub/CutLab: 24px grid, 1.8 stroke,
   rounded caps/joins, currentColor. Self-contained copy for this site. */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.CVIcons = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var F = ' fill="currentColor" stroke="none"';
  var ICONS = {
    cvDoc: '<path d="M6.5 2.8h7L18.5 8v12.2a1.5 1.5 0 0 1-1.5 1.5H6.5A1.5 1.5 0 0 1 5 20.2V4.3A1.5 1.5 0 0 1 6.5 2.8Z"/><path d="M13.5 2.8V8h5"/><circle cx="11.8" cy="11.6" r="1.9"/><path d="M8.4 17.6c.7-1.6 1.9-2.4 3.4-2.4s2.7.8 3.4 2.4"/>',
    lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2.2"/><path d="M8.2 10.5V7.8a3.8 3.8 0 0 1 7.6 0v2.7"/><circle cx="12" cy="15.2" r="1.5"'+F+'/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2.2"/><path d="M5.5 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5"/>',
    trash: '<path d="M4.5 6.5h15"/><path d="M9.5 6.5v-2a1.5 1.5 0 0 1 1.5-1.5h2a1.5 1.5 0 0 1 1.5 1.5v2"/><path d="m6.2 6.5.9 12.2A2 2 0 0 0 9.1 20.5h5.8a2 2 0 0 0 2-1.8l.9-12.2"/><path d="M10 10.5v6M14 10.5v6"/>',
    download: '<path d="M12 4v10.5"/><path d="m7.2 10.8 4.8 4.8 4.8-4.8"/><path d="M4.5 19.5h15"/>',
    upload: '<path d="M12 14.5V4"/><path d="m7.2 8.2 4.8-4.8 4.8 4.8"/><path d="M4.5 19.5h15"/>',
    fileDown: '<path d="M6.5 2.8h7L18.5 8v12.2a1.5 1.5 0 0 1-1.5 1.5H6.5A1.5 1.5 0 0 1 5 20.2V4.3A1.5 1.5 0 0 1 6.5 2.8Z"/><path d="M13.5 2.8V8h5"/><path d="M12 11.5v5.4"/><path d="m9.4 14.6 2.6 2.6 2.6-2.6"/>',
    fileUp: '<path d="M6.5 2.8h7L18.5 8v12.2a1.5 1.5 0 0 1-1.5 1.5H6.5A1.5 1.5 0 0 1 5 20.2V4.3A1.5 1.5 0 0 1 6.5 2.8Z"/><path d="M13.5 2.8V8h5"/><path d="M12 17.2v-5.4"/><path d="m9.4 14.4 2.6-2.6 2.6 2.6"/>',
    bulb: '<path d="M9.5 18.5h5M10.2 21h3.6"/><path d="M12 3a6 6 0 0 1 3.6 10.8c-.6.5-1 1.1-1.2 1.9l-.1.8h-4.6l-.1-.8c-.2-.8-.6-1.4-1.2-1.9A6 6 0 0 1 12 3Z"/>',
    star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8Z"/>',
    pencil: '<path d="M4 20l1-4L16.6 4.4a2.1 2.1 0 0 1 3 3L8 19Z"/><path d="m14.8 6.2 3 3"/>',
    eye: '<path d="M2.5 12S6 5.2 12 5.2 21.5 12 21.5 12 18 18.8 12 18.8 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="1"'+F+'/>',
    user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.8 20.2c1.2-3.4 3.9-5 7.2-5s6 1.6 7.2 5"/>',
    users: '<circle cx="9" cy="8.4" r="3.4"/><path d="M2.8 19.8c1-3 3.3-4.5 6.2-4.5s5.2 1.5 6.2 4.5"/><path d="M15.8 5.4a3.4 3.4 0 0 1 0 6.2M18.6 15.7c1.3.8 2.2 2.1 2.7 4.1"/>',
    penLine: '<path d="M4 6.5h9M4 11h6.5M4 15.5h8"/><path d="m14.8 20.2.7-3.4 5-5a1.8 1.8 0 0 1 2.5 2.5l-5 5Z"/>',
    briefcase: '<rect x="3" y="7.5" width="18" height="12.5" rx="2.4"/><path d="M9 7.5V6a3 3 0 0 1 3-3 3 3 0 0 1 3 3v1.5"/><path d="M3 12.8h18"/><path d="M10.4 12.8v1.4a1.6 1.6 0 0 0 3.2 0v-1.4"/>',
    gradCap: '<path d="m12 4.5 10 4.5-10 4.5L2 9Z"/><path d="M6.5 11.2v4.6c0 1.4 2.5 2.7 5.5 2.7s5.5-1.3 5.5-2.7v-4.6"/><path d="M22 9v5.5"/>',
    sliders: '<path d="M5 7h9M18 7h1M5 12h3M12 12h7M5 17h11M20 17h-1"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="12" r="2.2"/><circle cx="18" cy="17" r="2.2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.7 3.9 9S14.6 18.4 12 21c-2.6-2.6-3.9-5.7-3.9-9S9.4 5.6 12 3Z"/>',
    medal: '<circle cx="12" cy="14.5" r="5.5"/><path d="m12 11.8 1 2 2.2.3-1.6 1.6.4 2.2-2-1-2 1 .4-2.2-1.6-1.6 2.2-.3Z"/><path d="m8.6 9.8-2.4-6h4.3l1.5 3.6M15.4 9.8l2.4-6h-4.3L12 7.4"/>',
    flag: '<path d="M5.5 21.5v-18"/><path d="M5.5 4c3.2-1.8 5.4 1.2 8.5 0 1.7-.7 3.2-.6 4.5.2v7.3c-1.3-.8-2.8-.9-4.5-.2-3.1 1.2-5.3-1.8-8.5 0"/>',
    palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.9 1.8-1.8 0-.7-.4-1.2-.4-1.9 0-.9.8-1.6 1.9-1.6H17a4.5 4.5 0 0 0 4.5-4.4C21.5 6.3 17.2 3.5 12 3.5Z"/><circle cx="7.6" cy="10.4" r="1.15"'+F+'/><circle cx="11.4" cy="7.4" r="1.15"'+F+'/><circle cx="15.8" cy="9" r="1.15"'+F+'/>',
    image: '<rect x="3" y="4.5" width="18" height="15" rx="2.4"/><circle cx="8.6" cy="9.6" r="1.7"/><path d="m4.5 17.5 5-5 3.4 3.4 2.6-2.6 4 4"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    chevronUp: '<path d="m5.5 14.5 6.5-6.5 6.5 6.5"/>',
    chevronDown: '<path d="m5.5 9.5 6.5 6.5 6.5-6.5"/>',
    check: '<path d="m4.5 12.5 5 5L19.5 6.5"/>',
    alert: '<path d="M12 4 2.8 19.5h18.4Z"/><path d="M12 10v4.2"/><path d="M12 17.2h.01" stroke-width="2.6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.8h.01" stroke-width="2.6"/>',
    sparkles: '<path d="M11 3.5l1.7 5 5 1.7-5 1.7L11 17l-1.7-5.1-5-1.7 5-1.7Z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z"/>',
    spark: '<path d="M12 3l1.9 7.1L21 12l-7.1 1.9L12 21l-1.9-7.1L3 12l7.1-1.9Z"'+F+'/>',
    type: '<path d="M5 6.5V4.8A.8.8 0 0 1 5.8 4h12.4a.8.8 0 0 1 .8.8v1.7"/><path d="M12 4v16M9 20h6"/>',
    layout: '<rect x="3.5" y="3.5" width="17" height="17" rx="2.4"/><path d="M9.5 3.5v17M9.5 9.5h11"/>',
    arrowRight: '<path d="M4.5 12h15"/><path d="m13.8 6 6 6-6 6"/>',
    gauge: '<path d="M4.5 19a9 9 0 1 1 15 0"/><path d="m12 14.5 4.2-5.2"/><circle cx="12" cy="14.5" r="1.3"'+F+'/>'
  };

  function icon(name, size, cls) {
    var body = ICONS[name] || ICONS.info;
    size = size || 20;
    return '<svg class="ic' + (cls ? " " + cls : "") + '" width="' + size +
      '" height="' + size + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" ' +
      'stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      body + "</svg>";
  }

  /* Replace every [data-icon] placeholder with its SVG. Size via data-icon-size. */
  function hydrate(scope) {
    var root = scope || (typeof document !== "undefined" ? document : null);
    if (!root) return;
    root.querySelectorAll("[data-icon]").forEach(function (el) {
      el.innerHTML = icon(el.getAttribute("data-icon"),
        Number(el.getAttribute("data-icon-size")) || 20);
      el.classList.add("ic-slot");
    });
  }

  return { ICONS: ICONS, icon: icon, hydrate: hydrate };
});
