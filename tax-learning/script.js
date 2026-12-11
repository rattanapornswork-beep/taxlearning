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