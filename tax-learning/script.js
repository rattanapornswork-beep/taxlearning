"use strict";

const pages = Array.from(document.querySelectorAll(".page"));
const navigationLinks = Array.from(document.querySelectorAll(".navbar-menu a[data-target]"));

function showPage(target, updateHistory) {
  const page = document.getElementById(target);
  if (!page || !page.classList.contains("page")) return;

  pages.forEach((item) => {
    const isActive = item === page;
    item.classList.toggle("active", isActive);
    item.hidden = !isActive;
  });

  navigationLinks.forEach((link) => {
    if (link.dataset.target === target) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  document.body.classList.toggle("is-home", target === "home");

  if (updateHistory && window.location.hash !== `#${target}`) {
    window.history.pushState(null, "", `#${target}`);
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;

  const scrollTrigger = event.target.closest("[data-scroll]");
  if (scrollTrigger) {
    const section = document.getElementById(scrollTrigger.dataset.scroll);
    if (section) {
      event.preventDefault();
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    return;
  }

  const pageTrigger = event.target.closest("[data-target]");
  if (!pageTrigger) return;

  event.preventDefault();
  showPage(pageTrigger.dataset.target, true);
});

document.addEventListener("keydown", (event) => {
  if (!(event.target instanceof Element)) return;

  const card = event.target.closest(".lesson-card[data-target]");
  if (card && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    showPage(card.dataset.target, true);
  }
});

function showPageFromHash() {
  showPage(window.location.hash.slice(1) || "home", false);
}

window.addEventListener("popstate", showPageFromHash);
window.addEventListener("hashchange", showPageFromHash);

showPageFromHash();

const navDropdown = document.querySelector(".nav-dropdown");
if (navDropdown) {
  const navToggle = navDropdown.querySelector(".nav-dropdown-toggle");

  function setDropdown(open) {
    navDropdown.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
  }

  navToggle.addEventListener("click", (event) => {
    event.stopPropagation();
    setDropdown(!navDropdown.classList.contains("open"));
  });
  document.addEventListener("click", () => setDropdown(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setDropdown(false);
  });
}

/* TAX KNOWLEDGE MAP */
(function () {
  const header = document.querySelector(".navbar");
  const toggle = document.querySelector(".nav-toggle");
  const mapLink = document.querySelector('.navbar-menu a[data-target="map"]');

  function setMenu(open) {
    if (!header || !toggle) return;
    header.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "ปิดเมนู" : "เปิดเมนู");
  }

  function syncNav() {
    const active = document.querySelector(".page.active");
    if (mapLink && active && active.id.indexOf("map-") === 0) {
      mapLink.setAttribute("aria-current", "page");
    }
  }

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest(".navbar-menu a[data-target]")) setMenu(false);
    syncNav();
  });

  if (toggle) {
    toggle.addEventListener("click", (event) => {
      event.stopPropagation();
      setMenu(!header.classList.contains("menu-open"));
    });
  }
  window.addEventListener("resize", () => { if (window.innerWidth > 900) setMenu(false); });
  window.addEventListener("popstate", syncNav);
  window.addEventListener("hashchange", syncNav);
  syncNav();
})();

/* ===== หน้า "เริ่มทำงานครั้งแรก" (ไม่พึ่งโค้ดอื่น ถ้าไม่มี section จะไม่ทำงาน) ===== */
(function () {
  "use strict";
  const root = document.getElementById("map-first-job");
  if (!root) return;

  const $ = (s, el) => (el || root).querySelector(s);
  const $$ = (s, el) => Array.from((el || root).querySelectorAll(s));
  const scenes = $$(".fj-scene");
  const steps = $$("#fj-steps li");
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  let seen;

  function go(n, quiet) {
    scenes.forEach((s) => (s.hidden = Number(s.dataset.scene) !== n));
    steps.forEach((li, i) => {
      li.classList.toggle("is-now", i === n - 1);
      li.classList.toggle("is-done", i < n - 1);
    });
    if (!quiet) root.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function say(el, text, kind) {
    el.textContent = text;
    el.classList.remove("is-good", "is-bad");
    if (kind) el.classList.add(kind === "good" ? "is-good" : "is-bad");
  }

  /* ฉาก 1: อ่านสลิป */
  $$(".fj-field").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.classList.add("is-ok");
      seen.add(btn);
      say($("#fj-feedback1"), btn.dataset.msg);
      $("#fj-found").textContent = seen.size;
      if (seen.size === 4) $("#fj-next1").disabled = false;
    });
  });
  $("#fj-next1").addEventListener("click", () => go(2));

  /* ฉาก 2: จำลอง */
  function simulate() {
    const salary = Number($("#fj-salary").value);
    const bonus = Number($("#fj-bonus").value);
    const months = 13 - Number($("#fj-start").value);
    const limit = Number($('input[name="fj-status"]:checked').value);
    const annual = salary * months + bonus;
    $("#fj-v-salary").textContent = fmt(salary);
    $("#fj-v-bonus").textContent = fmt(bonus);
    $("#fj-annual").textContent = fmt(annual) + " (" + months + " เดือน)";
    const scale = limit * 1.5;
    $("#fj-fill").style.width = Math.min(100, (annual / scale) * 100) + "%";
    $("#fj-fill").classList.toggle("is-over", annual > limit);
    $("#fj-mark").style.left = (limit / scale) * 100 + "%";
    $("#fj-mark-label").textContent = "เกณฑ์ " + fmt(limit);
    if (annual > limit) {
      say($("#fj-verdict2"), "เกินเกณฑ์ " + fmt(annual - limit) + " บาท ต้องยื่นแบบ ภ.ง.ด.91 แม้หลังลดหย่อนอาจไม่ต้องจ่ายภาษีเลย", "bad");
    } else {
      say($("#fj-verdict2"), "ยังไม่ถึงเกณฑ์ เหลืออีก " + fmt(limit - annual) + " บาท จึงยังไม่มีหน้าที่ต้องยื่น", "good");
    }
  }
  ["#fj-salary", "#fj-bonus", "#fj-start"].forEach((s) => $(s).addEventListener("input", simulate));
  $$('input[name="fj-status"]').forEach((r) => r.addEventListener("change", simulate));
  $("#fj-next2").addEventListener("click", () => go(3));

  /* ฉาก 3: ตัดสินสถานการณ์ */
  $$(".fj-case").forEach((card) => {
    $$("[data-pick]", card).forEach((btn) => {
      btn.addEventListener("click", () => {
        const ok = btn.dataset.pick === card.dataset.answer;
        card.classList.add("is-done", ok ? "is-right" : "is-wrong");
        card.dataset.correct = ok ? "1" : "0";
        $(".fj-result", card).textContent = (ok ? "ถูกต้อง: " : "ยังไม่ใช่: ") + card.dataset.why;
        const n = $$(".fj-case.is-done").length;
        $("#fj-decided").textContent = n;
        if (n === 3) $("#fj-next3").disabled = false;
      });
    });
  });
  $("#fj-next3").addEventListener("click", () => { summary(); go(4); });

  /* ฉาก 4: สรุป */
  function summary() {
    const ok = $$(".fj-case").filter((c) => c.dataset.correct === "1").length;
    const items = [
      ["อ่านสลิป", "รู้แล้วว่าต้องดูเงินเดือนก่อนหัก ไม่ใช่ยอดเข้าบัญชี และภาษีหัก 0 ไม่ได้แปลว่าไม่ต้องยื่น"],
      ["ลองคำนวณ", "เห็นแล้วว่าเงินได้ทั้งปีขึ้นกับจำนวนเดือนที่ทำงานด้วย"],
      ["ตัดสินสถานการณ์", "ตอบถูก " + ok + " จาก 3 คน"]
    ];
    $("#fj-day").innerHTML = items.map((i) => "<li><b>" + i[0] + "</b><small>" + i[1] + "</small></li>").join("");
    const msg = ok === 3
      ? "เยี่ยมเลย คุณแยกได้แล้วว่าดูที่เงินได้รวมทั้งปี ไม่ใช่ดูว่าถูกหักภาษีหรือไม่"
      : "ไม่เป็นไร จำหลักไว้ว่าให้รวมเงินได้ทั้งปีก่อนหัก แล้วเทียบกับเกณฑ์ ลองเล่นใหม่อีกรอบได้";
    $("#fj-verdict").innerHTML = "<b>พี่นิด:</b> ";
    $("#fj-verdict").appendChild(document.createTextNode(msg));
  }

  function reset() {
    seen = new Set();
    $$(".fj-field").forEach((b) => b.classList.remove("is-ok"));
    $$(".fj-case").forEach((c) => { c.classList.remove("is-done", "is-right", "is-wrong"); delete c.dataset.correct; $(".fj-result", c).textContent = ""; });
    $("#fj-found").textContent = "0";
    $("#fj-decided").textContent = "0";
    $("#fj-next1").disabled = true;
    $("#fj-next3").disabled = true;
    say($("#fj-feedback1"), "แตะช่องใดก็ได้");
    simulate();
  }
  $("#fj-restart").addEventListener("click", () => { reset(); go(1); });

  reset();
  go(1, true);
})();
/* ===== หน้า "เริ่มขายของออนไลน์" ===== */
(function () {
  "use strict";
  const root = document.getElementById("map-online-shop");
  if (!root) return;

  const $ = (s, el) => (el || root).querySelector(s);
  const $$ = (s, el) => Array.from((el || root).querySelectorAll(s));
  const scenes = $$(".fj-scene");
  const steps = $$("#os-steps li");
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  let seen;

  function go(n, quiet) {
    scenes.forEach((s) => (s.hidden = Number(s.dataset.scene) !== n));
    steps.forEach((li, i) => {
      li.classList.toggle("is-now", i === n - 1);
      li.classList.toggle("is-done", i < n - 1);
    });
    if (!quiet) root.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function say(el, text, kind) {
    el.textContent = text;
    el.classList.remove("is-good", "is-bad");
    if (kind) el.classList.add(kind === "good" ? "is-good" : "is-bad");
  }

  /* ฉาก 1 */
  $$(".os-field").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.classList.add("is-ok");
      seen.add(btn);
      say($("#os-feedback1"), btn.dataset.msg);
      $("#os-found").textContent = seen.size;
      if (seen.size === 5) $("#os-next1").disabled = false;
    });
  });
  $("#os-next1").addEventListener("click", () => go(2));

  /* ฉาก 2 */
  function simulate() {
    const sales = Number($("#os-sales").value);
    const months = Number($("#os-months").value);
    const costPct = Number($("#os-cost").value);
    const limit = Number($('input[name="os-status"]:checked').value);
    const annual = sales * months;
    $("#os-v-sales").textContent = fmt(sales);
    $("#os-v-cost").textContent = costPct;
    $("#os-annual").textContent = fmt(annual) + " (" + months + " เดือน)";

    const scale = limit * 3;
    $("#os-fill").style.width = Math.min(100, (annual / scale) * 100) + "%";
    $("#os-fill").classList.toggle("is-over", annual > limit);
    $("#os-mark").style.left = (limit / scale) * 100 + "%";
    $("#os-mark-label").textContent = "เกณฑ์ " + fmt(limit);

    if (annual > limit) {
      say($("#os-verdict2"), "เกินเกณฑ์ " + fmt(annual - limit) + " บาท ต้องยื่นภาษีเงินได้ (ภ.ง.ด.94 กลางปี และ ภ.ง.ด.90 ปลายปี)", "bad");
    } else {
      say($("#os-verdict2"), "ยังไม่ถึงเกณฑ์ เหลืออีก " + fmt(limit - annual) + " บาท จึงยังไม่มีหน้าที่ต้องยื่น", "good");
    }

    const flat = annual * 0.6;
    const actual = (annual * costPct) / 100;
    $("#os-deduct").textContent = flat >= actual
      ? "เหมา 60% หักได้ " + fmt(flat) + " บาท มากกว่าตามจริง " + fmt(actual) + " บาท และไม่ต้องเก็บหลักฐานรายจ่าย"
      : "ตามจริงหักได้ " + fmt(actual) + " บาท มากกว่าเหมา 60% (" + fmt(flat) + " บาท) แต่ต้องมีบัญชีและหลักฐานครบ";

    const pct = (annual / 1800000) * 100;
    $("#os-vat").textContent = annual > 1800000
      ? "ยอดขายเกิน 1.8 ล้านบาท ต้องจดทะเบียน VAT ภายใน 30 วัน"
      : "ยอดขายคิดเป็น " + pct.toFixed(1) + "% ของเกณฑ์จด VAT (1,800,000 บาทต่อปี)";
  }
  ["#os-sales", "#os-cost", "#os-months"].forEach((s) => $(s).addEventListener("input", simulate));
  $$('input[name="os-status"]').forEach((r) => r.addEventListener("change", simulate));
  $("#os-next2").addEventListener("click", () => go(3));

  /* ฉาก 3 */
  $$(".fj-case").forEach((card) => {
    $$("[data-pick]", card).forEach((btn) => {
      btn.addEventListener("click", () => {
        const ok = btn.dataset.pick === card.dataset.answer;
        card.classList.add("is-done", ok ? "is-right" : "is-wrong");
        card.dataset.correct = ok ? "1" : "0";
        $(".fj-result", card).textContent = (ok ? "ถูกต้อง: " : "ยังไม่ใช่: ") + card.dataset.why;
        const n = $$(".fj-case.is-done").length;
        $("#os-decided").textContent = n;
        if (n === 3) $("#os-next3").disabled = false;
      });
    });
  });
  $("#os-next3").addEventListener("click", () => { summary(); go(4); });

  /* ฉาก 4 */
  function summary() {
    const ok = $$(".fj-case").filter((c) => c.dataset.correct === "1").length;
    const items = [
      ["อ่านยอดโอน", "รายได้คือยอดขายเต็ม ไม่ใช่ยอดที่โอนเข้าบัญชีหลังหักค่าธรรมเนียม"],
      ["ลองจำลอง", "เกณฑ์ยื่นภาษีนับจากรายได้ทั้งปี และเลือกหักค่าใช้จ่ายได้ 2 แบบ"],
      ["ตัดสินสถานการณ์", "ตอบถูก " + ok + " จาก 3 คน"]
    ];
    $("#os-day").innerHTML = items.map((i) => "<li><b>" + i[0] + "</b><small>" + i[1] + "</small></li>").join("");
    const msg = ok === 3
      ? "เก่งมาก คุณแยกได้แล้วว่าดูที่ยอดขายทั้งปี ไม่ใช่กำไร และรู้ว่า 1.8 ล้านบาทคือจุดจด VAT"
      : "ไม่เป็นไร ท่องไว้สั้นๆ ว่ายื่นภาษีเงินได้ดูที่ยอดขายทั้งปี จด VAT ดูที่ 1.8 ล้านบาท ลองเล่นใหม่ได้";
    $("#os-verdict").innerHTML = "<b>พี่มด:</b> ";
    $("#os-verdict").appendChild(document.createTextNode(msg));
  }

  function reset() {
    seen = new Set();
    $$(".os-field").forEach((b) => b.classList.remove("is-ok"));
    $$(".fj-case").forEach((c) => { c.classList.remove("is-done", "is-right", "is-wrong"); delete c.dataset.correct; $(".fj-result", c).textContent = ""; });
    $("#os-found").textContent = "0";
    $("#os-decided").textContent = "0";
    $("#os-next1").disabled = true;
    $("#os-next3").disabled = true;
    say($("#os-feedback1"), "แตะช่องใดก็ได้");
    simulate();
  }
  $("#os-restart").addEventListener("click", () => { reset(); go(1); });

  reset();
  go(1, true);
})();
/* ===== หน้า "ซื้อสินค้าและได้รับใบกำกับภาษี" ===== */
(function () {
  "use strict";
  const root = document.getElementById("map-invoice");
  if (!root) return;

  const $ = (s, el) => (el || root).querySelector(s);
  const $$ = (s, el) => Array.from((el || root).querySelectorAll(s));
  const scenes = $$(".fj-scene");
  const steps = $$("#iv-steps li");
  const fmt = (n) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const VAT = 0.07;
  let seen;

  function go(n, quiet) {
    scenes.forEach((s) => (s.hidden = Number(s.dataset.scene) !== n));
    steps.forEach((li, i) => {
      li.classList.toggle("is-now", i === n - 1);
      li.classList.toggle("is-done", i < n - 1);
    });
    if (!quiet) root.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function say(el, text, kind) {
    el.textContent = text;
    el.classList.remove("is-good", "is-bad");
    if (kind) el.classList.add(kind === "good" ? "is-good" : "is-bad");
  }

  /* ฉาก 1: ตรวจใบกำกับ */
  $$(".iv-field").forEach((btn) => {
    btn.addEventListener("click", () => {
      const bad = btn.dataset.flag === "err";
      btn.classList.remove("is-ok", "is-err");
      btn.classList.add(bad ? "is-err" : "is-ok");
      seen.add(btn);
      say($("#iv-feedback1"), btn.dataset.msg, bad ? "bad" : "good");
      $("#iv-found").textContent = seen.size;
      if (seen.size === 6) $("#iv-next1").disabled = false;
    });
  });
  $("#iv-next1").addEventListener("click", () => go(2));

  /* ฉาก 2: จำลอง */
  function simulate() {
    const price = Number($("#iv-price").value);
    const incl = $('input[name="iv-mode"]:checked').value === "incl";
    const form = $('input[name="iv-form"]:checked').value;
    const buyer = $('input[name="iv-buyer"]:checked').value;

    const base = incl ? price / (1 + VAT) : price;
    const vat = incl ? price - base : price * VAT;
    const total = base + vat;

    $("#iv-v-price").textContent = Math.round(price).toLocaleString("en-US");
    $("#iv-base").textContent = fmt(base);
    $("#iv-vat").textContent = fmt(vat);
    $("#iv-total").textContent = fmt(total);

    if (buyer === "non") {
      say($("#iv-verdict2"), "ผู้ซื้อที่ไม่ได้จดทะเบียน VAT ไม่มีสิทธิ์นำภาษีซื้อไปหักภาษีขาย ภาษี " + fmt(vat) + " บาทจึงเป็นต้นทุนของคุณ", "bad");
    } else if (form === "abb") {
      say($("#iv-verdict2"), "ใบกำกับอย่างย่อไม่มีชื่อผู้ซื้อ โดยทั่วไปนำมาใช้เป็นภาษีซื้อไม่ได้ ควรขอใบกำกับเต็มรูปตั้งแต่ตอนซื้อ", "bad");
    } else {
      say($("#iv-verdict2"), "นำภาษีซื้อ " + fmt(vat) + " บาทไปหักจากภาษีขายได้ ถ้าใบกำกับครบถ้วนและไม่ใช่ภาษีซื้อต้องห้าม", "good");
    }
  }
  $("#iv-price").addEventListener("input", simulate);
  ["iv-mode", "iv-form", "iv-buyer"].forEach((name) => {
    $$('input[name="' + name + '"]').forEach((r) => r.addEventListener("change", simulate));
  });
  $("#iv-next2").addEventListener("click", () => go(3));

  /* ฉาก 3: ตัดสินสถานการณ์ */
  $$(".fj-case").forEach((card) => {
    $$("[data-pick]", card).forEach((btn) => {
      btn.addEventListener("click", () => {
        const ok = btn.dataset.pick === card.dataset.answer;
        card.classList.add("is-done", ok ? "is-right" : "is-wrong");
        card.dataset.correct = ok ? "1" : "0";
        $(".fj-result", card).textContent = (ok ? "ถูกต้อง: " : "ยังไม่ใช่: ") + card.dataset.why;
        const n = $$(".fj-case.is-done").length;
        $("#iv-decided").textContent = n;
        if (n === 3) $("#iv-next3").disabled = false;
      });
    });
  });
  $("#iv-next3").addEventListener("click", () => { summary(); go(4); });

  /* ฉาก 4: สรุป */
  function summary() {
    const ok = $$(".fj-case").filter((c) => c.dataset.correct === "1").length;
    const items = [
      ["ตรวจใบกำกับ", "ใบกำกับแบบเต็มรูปต้องมีครบทุกรายการ เช่น ที่อยู่ผู้ซื้อและวันที่ ถ้าขาดต้องขอให้ผู้ขายแก้ไข"],
      ["ลองจำลอง", "ภาษีซื้อใช้ได้เมื่อผู้ซื้อจด VAT และมีใบกำกับเต็มรูปที่ถูกต้อง"],
      ["ตัดสินสถานการณ์", "ตอบถูก " + ok + " จาก 3 ราย"]
    ];
    $("#iv-day").innerHTML = items.map((i) => "<li><b>" + i[0] + "</b><small>" + i[1] + "</small></li>").join("");
    const msg = ok === 3
      ? "เยี่ยมมาก คุณแยกได้แล้วว่าใบกำกับที่ใช้ได้ต้องครบ ถูกต้อง และเป็นชื่อกิจการของเรา"
      : "ไม่เป็นไร จำสั้นๆ ว่า ต้องเป็นใบกำกับภาษี ครบทุกรายการ และชื่อผู้ซื้อตรงกับกิจการ ลองเล่นใหม่ได้";
    $("#iv-verdict").innerHTML = "<b>พี่แอน:</b> ";
    $("#iv-verdict").appendChild(document.createTextNode(msg));
  }

  function reset() {
    seen = new Set();
    $$(".iv-field").forEach((b) => b.classList.remove("is-ok", "is-err"));
    $$(".fj-case").forEach((c) => {
      c.classList.remove("is-done", "is-right", "is-wrong");
      delete c.dataset.correct;
      $(".fj-result", c).textContent = "";
    });
    $("#iv-found").textContent = "0";
    $("#iv-decided").textContent = "0";
    $("#iv-next1").disabled = true;
    $("#iv-next3").disabled = true;
    say($("#iv-feedback1"), "แตะช่องใดก็ได้");
    simulate();
  }
  $("#iv-restart").addEventListener("click", () => { reset(); go(1); });

  reset();
  go(1, true);
})();
/* ===== หน้า "รับงานอิสระและมีรายได้หลายทาง" ===== */
(function () {
  "use strict";
  const root = document.getElementById("map-freelance");
  if (!root) return;

  const $ = (s, el) => (el || root).querySelector(s);
  const $$ = (s, el) => Array.from((el || root).querySelectorAll(s));
  const scenes = $$(".fj-scene");
  const steps = $$("#fl-steps li");
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  let seen;

  function go(n, quiet) {
    scenes.forEach((s) => (s.hidden = Number(s.dataset.scene) !== n));
    steps.forEach((li, i) => {
      li.classList.toggle("is-now", i === n - 1);
      li.classList.toggle("is-done", i < n - 1);
    });
    if (!quiet) root.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function say(el, text, kind) {
    el.textContent = text;
    el.classList.remove("is-good", "is-bad");
    if (kind) el.classList.add(kind === "good" ? "is-good" : "is-bad");
  }

  /* ฉาก 1 */
  $$(".fl-field").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.classList.add("is-ok");
      seen.add(btn);
      say($("#fl-feedback1"), btn.dataset.msg);
      $("#fl-found").textContent = seen.size;
      if (seen.size === 6) $("#fl-next1").disabled = false;
    });
  });
  $("#fl-next1").addEventListener("click", () => go(2));

  /* ฉาก 2 */
  function simulate() {
    const salary = Number($("#fl-salary").value);
    const free = Number($("#fl-free").value);
    const sales = Number($("#fl-sales").value);
    const married = $('input[name="fl-status"]:checked').value === "married";
    const otherLimit = married ? 120000 : 60000;
    const mainLimit = married ? 220000 : 120000;

    const other = free + sales;
    const total = salary * 12 + other;

    $("#fl-v-salary").textContent = fmt(salary);
    $("#fl-v-free").textContent = fmt(free);
    $("#fl-v-sales").textContent = fmt(sales);
    $("#fl-other").textContent = fmt(other);
    $("#fl-total").textContent = fmt(total);

    const scale = otherLimit * 3;
    $("#fl-fill").style.width = Math.min(100, (other / scale) * 100) + "%";
    $("#fl-fill").classList.toggle("is-over", other > otherLimit);
    $("#fl-mark").style.left = (otherLimit / scale) * 100 + "%";
    $("#fl-mark-label").textContent = "เกณฑ์รายได้นอกเงินเดือน " + fmt(otherLimit);

    const mustFile = other > otherLimit || total > mainLimit;
    if (mustFile) {
      say($("#fl-verdict2"), other > otherLimit
        ? "รายได้นอกเงินเดือนเกินเกณฑ์ " + fmt(other - otherLimit) + " บาท ต้องยื่นภาษีเงินได้"
        : "รายได้รวมเกินเกณฑ์ " + fmt(total - mainLimit) + " บาท ต้องยื่นภาษีเงินได้", "bad");
    } else {
      say($("#fl-verdict2"), "ยังไม่ถึงเกณฑ์ที่ต้องยื่นตามหลักทั่วไป แต่ถ้าถูกหักภาษีไว้ อาจยื่นเพื่อขอคืนได้", "good");
    }

    let form = "ไม่มีรายได้นอกเงินเดือน ถ้าต้องยื่น ใช้ ภ.ง.ด.91 (เงินเดือนอย่างเดียว)";
    if (other > 0) {
      form = "มีรายได้นอกเงินเดือน ใช้แบบ ภ.ง.ด.90" +
        (sales > 0 ? " และอาจต้องยื่น ภ.ง.ด.94 กลางปีสำหรับรายได้ขายของ" : "");
    }
    $("#fl-form").textContent = "แบบที่ใช้: " + form;

    const ded = Math.min(free * 0.5, 100000);
    $("#fl-deduct").textContent = free > 0
      ? "ค่าจ้างงานเสริม " + fmt(free) + " บาท หักค่าใช้จ่ายได้ประมาณ " + fmt(ded) + " บาท (ราวร้อยละ 50 ไม่เกิน 100,000 บาท เป็นตัวอย่างหลักทั่วไป ตรวจเงื่อนไขจริงกับกรมสรรพากร)"
      : "ไม่มีค่าจ้างงานเสริมในการจำลอง";

    $("#fl-wht").textContent = free > 0
      ? "ถ้าลูกค้าเป็นนิติบุคคลและหักไว้ 3% ภาษีที่ถูกหักราว " + fmt(free * 0.03) + " บาท เป็นเครดิตนำไปหักตอนยื่น (อัตราจริงขึ้นกับประเภทงาน)"
      : "";
  }
  ["#fl-salary", "#fl-free", "#fl-sales"].forEach((s) => $(s).addEventListener("input", simulate));
  $$('input[name="fl-status"]').forEach((r) => r.addEventListener("change", simulate));
  $("#fl-next2").addEventListener("click", () => go(3));

  /* ฉาก 3 */
  $$(".fj-case").forEach((card) => {
    $$("[data-pick]", card).forEach((btn) => {
      btn.addEventListener("click", () => {
        const ok = btn.dataset.pick === card.dataset.answer;
        card.classList.add("is-done", ok ? "is-right" : "is-wrong");
        card.dataset.correct = ok ? "1" : "0";
        $(".fj-result", card).textContent = (ok ? "ถูกต้อง: " : "ยังไม่ใช่: ") + card.dataset.why;
        const n = $$(".fj-case.is-done").length;
        $("#fl-decided").textContent = n;
        if (n === 3) $("#fl-next3").disabled = false;
      });
    });
  });
  $("#fl-next3").addEventListener("click", () => { summary(); go(4); });

  /* ฉาก 4 */
  function summary() {
    const ok = $$(".fj-case").filter((c) => c.dataset.correct === "1").length;
    const items = [
      ["แยกประเภทรายได้", "เงินเดือนเป็นเงินได้ประเภท 1 ส่วนงานรับจ้าง ขายของ ค่าเช่า ดอกเบี้ย เป็นประเภทอื่น ต้องรวมให้ครบ"],
      ["ลองจำลอง", "ถ้ามีรายได้นอกเงินเดือน ใช้ ภ.ง.ด.90 และเกณฑ์ที่ต้องยื่นต่ำกว่ากรณีมีเงินเดือนอย่างเดียว"],
      ["ตัดสินสถานการณ์", "ตอบถูก " + ok + " จาก 3 คน"]
    ];
    $("#fl-day").innerHTML = items.map((i) => "<li><b>" + i[0] + "</b><small>" + i[1] + "</small></li>").join("");
    const msg = ok === 3
      ? "เยี่ยมเลย คุณรู้แล้วว่าภาษีที่ถูกหักไว้เป็นเครดิต ไม่ใช่การจบหน้าที่ และต้องรวมรายได้ทุกทางในแบบเดียว"
      : "ไม่เป็นไร จำสั้นๆ ว่า รวมรายได้ทุกทาง มีรายได้นอกเงินเดือนใช้ ภ.ง.ด.90 และภาษีที่ถูกหักเป็นเครดิต ลองเล่นใหม่ได้";
    $("#fl-verdict").innerHTML = "<b>พี่ฟ้า:</b> ";
    $("#fl-verdict").appendChild(document.createTextNode(msg));
  }

  function reset() {
    seen = new Set();
    $$(".fl-field").forEach((b) => b.classList.remove("is-ok"));
    $$(".fj-case").forEach((c) => {
      c.classList.remove("is-done", "is-right", "is-wrong");
      delete c.dataset.correct;
      $(".fj-result", c).textContent = "";
    });
    $("#fl-found").textContent = "0";
    $("#fl-decided").textContent = "0";
    $("#fl-next1").disabled = true;
    $("#fl-next3").disabled = true;
    say($("#fl-feedback1"), "แตะรายการใดก็ได้");
    simulate();
  }
  $("#fl-restart").addEventListener("click", () => { reset(); go(1); });

  reset();
  go(1, true);
})();
/* ===== หน้า "เริ่มต้นประกอบธุรกิจ" ===== */
(function () {
  "use strict";
  const root = document.getElementById("map-business");
  if (!root) return;

  const $ = (s, el) => (el || root).querySelector(s);
  const $$ = (s, el) => Array.from((el || root).querySelectorAll(s));
  const scenes = $$(".fj-scene");
  const steps = $$("#bz-steps li");
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  const LIMIT = 1800000;
  let seen;

  function go(n, quiet) {
    scenes.forEach((s) => (s.hidden = Number(s.dataset.scene) !== n));
    steps.forEach((li, i) => {
      li.classList.toggle("is-now", i === n - 1);
      li.classList.toggle("is-done", i < n - 1);
    });
    if (!quiet) root.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function say(el, text, kind) {
    el.textContent = text;
    el.classList.remove("is-good", "is-bad");
    if (kind) el.classList.add(kind === "good" ? "is-good" : "is-bad");
  }

  const val = (name) => $('input[name="' + name + '"]:checked').value;

  /* ฉาก 1 */
  $$(".bz-field").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.classList.add("is-ok");
      seen.add(btn);
      say($("#bz-feedback1"), btn.dataset.msg);
      $("#bz-found").textContent = seen.size;
      if (seen.size === 6) $("#bz-next1").disabled = false;
    });
  });
  $("#bz-next1").addEventListener("click", () => go(2));

  /* ฉาก 2 */
  function simulate() {
    const sales = Number($("#bz-sales").value);
    const type = val("bz-type");
    const staff = val("bz-staff") === "yes";
    const over = sales > LIMIT;
    const scale = LIMIT * 1.5;

    $("#bz-v-sales").textContent = fmt(sales);
    $("#bz-pct").textContent = ((sales / LIMIT) * 100).toFixed(0);
    $("#bz-fill").style.width = Math.min(100, (sales / scale) * 100) + "%";
    $("#bz-fill").classList.toggle("is-over", over);
    $("#bz-mark").style.left = (LIMIT / scale) * 100 + "%";

    if (over) {
      say($("#bz-verdict2"), "ยอดขายเกินเกณฑ์ " + fmt(sales - LIMIT) + " บาท ต้องจดทะเบียน VAT ภายใน 30 วันนับจากวันที่เกิน", "bad");
    } else {
      say($("#bz-verdict2"), "ยังไม่ถึงเกณฑ์ เหลืออีก " + fmt(LIMIT - sales) + " บาท ยังไม่บังคับจด VAT แต่จดโดยสมัครใจได้", "good");
    }

    $("#bz-income").textContent = type === "company"
      ? "ภาษีเงินได้: นิติบุคคลยื่น ภ.ง.ด.51 (กลางปี) และ ภ.ง.ด.50 (ปลายปี) ต้องมีบัญชีและงบการเงิน"
      : "ภาษีเงินได้: บุคคลธรรมดายื่น ภ.ง.ด.94 (กลางปี) และ ภ.ง.ด.90 (ปลายปี)";

    $("#bz-vatform").textContent = over
      ? "VAT: ออกใบกำกับภาษีและยื่น ภ.พ.30 ทุกเดือน"
      : "VAT: ถ้าไม่ได้จด ไม่ต้องยื่น ภ.พ.30 แต่ห้ามออกใบกำกับภาษี";

    $("#bz-staffline").textContent = staff
      ? "พนักงาน: ขึ้นทะเบียนนายจ้างกับประกันสังคม และหักภาษีเงินเดือนส่งกรมสรรพากรด้วย ภ.ง.ด.1 (ถ้าเงินเดือนถึงเกณฑ์ต้องหัก)"
      : "พนักงาน: ยังไม่มี จึงยังไม่มีหน้าที่นายจ้าง";
  }
  $("#bz-sales").addEventListener("input", simulate);
  ["bz-type", "bz-staff"].forEach((name) => {
    $$('input[name="' + name + '"]').forEach((r) => r.addEventListener("change", simulate));
  });
  $("#bz-next2").addEventListener("click", () => go(3));

  /* ฉาก 3 */
  $$(".fj-case").forEach((card) => {
    $$("[data-pick]", card).forEach((btn) => {
      btn.addEventListener("click", () => {
        const ok = btn.dataset.pick === card.dataset.answer;
        card.classList.add("is-done", ok ? "is-right" : "is-wrong");
        card.dataset.correct = ok ? "1" : "0";
        $(".fj-result", card).textContent = (ok ? "ถูกต้อง: " : "ยังไม่ใช่: ") + card.dataset.why;
        const n = $$(".fj-case.is-done").length;
        $("#bz-decided").textContent = n;
        if (n === 3) $("#bz-next3").disabled = false;
      });
    });
  });
  $("#bz-next3").addEventListener("click", () => { summary(); go(4); });

  /* ฉาก 4 */
  function summary() {
    const ok = $$(".fj-case").filter((c) => c.dataset.correct === "1").length;
    const items = [
      ["ดูหน้าที่", "รูปแบบกิจการ เลขผู้เสียภาษี VAT ภาษีเงินได้ หัก ณ ที่จ่าย และบัญชี คือหน้าที่หลัก 6 ข้อ"],
      ["ลองจำลอง", "ยอดขาย 1.8 ล้านบาทต่อปีคือจุดจด VAT และรูปแบบกิจการกำหนดว่ายื่นแบบไหน"],
      ["ตัดสินสถานการณ์", "ตอบถูก " + ok + " จาก 3 คน"]
    ];
    $("#bz-day").innerHTML = items.map((i) => "<li><b>" + i[0] + "</b><small>" + i[1] + "</small></li>").join("");
    const msg = ok === 3
      ? "เยี่ยมมาก คุณแยกได้แล้วว่าอะไรบังคับ อะไรสมัครใจ และรู้ว่านิติบุคคลมีหน้าที่แม้ไม่มีรายได้"
      : "ไม่เป็นไร จำสั้นๆ ว่า VAT ดูที่ 1.8 ล้านบาท นิติบุคคลต้องยื่นทุกปีแม้ไม่มีรายได้ และมีลูกจ้างต้องขึ้นทะเบียนประกันสังคม ลองเล่นใหม่ได้";
    $("#bz-verdict").innerHTML = "<b>พี่โอ๋:</b> ";
    $("#bz-verdict").appendChild(document.createTextNode(msg));
  }

  function reset() {
    seen = new Set();
    $$(".bz-field").forEach((b) => b.classList.remove("is-ok"));
    $$(".fj-case").forEach((c) => {
      c.classList.remove("is-done", "is-right", "is-wrong");
      delete c.dataset.correct;
      $(".fj-result", c).textContent = "";
    });
    $("#bz-found").textContent = "0";
    $("#bz-decided").textContent = "0";
    $("#bz-next1").disabled = true;
    $("#bz-next3").disabled = true;
    say($("#bz-feedback1"), "แตะข้อใดก็ได้");
    simulate();
  }
  $("#bz-restart").addEventListener("click", () => { reset(); go(1); });

  reset();
  go(1, true);
})();