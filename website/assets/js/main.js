/* SuproSafe website — small, dependency-free scripts */
(function () {
  "use strict";

  /* ---- Contact details: change here if they ever change ---- */
  var CONTACT = {
    email: "info@suprosafe.com",
    phoneDisplay: "+91 77939 23331",
    whatsapp: "917793923331" // country code + number, no "+" or spaces
  };

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobile navigation */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* Footer year */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* Watchman24 alert demonstration (home hero) */
  var card = document.querySelector("[data-alert-demo]");
  if (card) {
    var alerts = [
      { tag: "Gate open", title: "Main gate open for 5 min", meta: "Cam 01, allowed limit 2 min", level: 1 },
      { tag: "Overstay", title: "Visitor car parked 4 h 12 min", meta: "Cam 03, visitor bay V2, limit 3 h", level: 2 },
      { tag: "Stray animal", title: "Dog in children's play area", meta: "Cam 05, play area zone", level: 1 },
      { tag: "Wrong parking", title: "Unregistered car in slot B-202", meta: "Cam 09, podium parking", level: 2 },
      { tag: "Guard alertness", title: "No movement at post for 10 min", meta: "Cam 02, sent to supervisor", level: 3 }
    ];
    var body = card.querySelector(".alert-body");
    var bars = card.querySelectorAll(".alert-level i");
    var i = 0;
    var render = function () {
      var a = alerts[i];
      body.innerHTML =
        '<span class="alert-tag">' + a.tag + "</span>" +
        '<p class="alert-title">' + a.title + "</p>" +
        '<p class="alert-meta">' + a.meta + "</p>";
      for (var b = 0; b < bars.length; b++) bars[b].classList.toggle("on", b < a.level);
      card.querySelector("[data-level-label]").textContent = "Level " + a.level;
      if (!reduceMotion) {
        body.classList.remove("swap");
        void body.offsetWidth;
        body.classList.add("swap");
      }
    };
    render();
    if (!reduceMotion) {
      var timer = setInterval(function () { i = (i + 1) % alerts.length; render(); }, 3800);
      card.addEventListener("mouseenter", function () { clearInterval(timer); });
    }
  }

  /* Security score bars fill when visible */
  var barList = document.querySelectorAll(".bars .fill");
  if (barList.length) {
    var fill = function () {
      barList.forEach(function (f) { f.style.width = f.getAttribute("data-value") + "%"; });
    };
    if ("IntersectionObserver" in window && !reduceMotion) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { fill(); io.disconnect(); } });
      }, { threshold: 0.35 });
      io.observe(barList[0].closest(".bars"));
    } else { fill(); }
  }

  /* Enquiry form — opens e-mail or WhatsApp with the details filled in */
  var form = document.getElementById("enquiry-form");
  if (form) {
    var status = document.getElementById("form-status");

    var validate = function () {
      var ok = true;
      form.querySelectorAll("[required]").forEach(function (el) {
        var field = el.closest(".field");
        var valid = el.value.trim() !== "" && (!el.checkValidity || el.checkValidity());
        if (el.name === "phone") valid = /^[+0-9 ()-]{8,}$/.test(el.value.trim());
        field.classList.toggle("invalid", !valid);
        if (!valid && ok) { el.focus(); ok = false; }
      });
      return ok;
    };

    var compose = function () {
      var d = new FormData(form);
      var lines = [
        "Name: " + d.get("name"),
        "Organisation: " + (d.get("organisation") || "-"),
        "Phone: " + d.get("phone"),
        "Email: " + (d.get("email") || "-"),
        "Type of premises: " + d.get("premises"),
        "Looking for: " + d.get("service"),
        "",
        (d.get("message") || "").trim()
      ];
      return { subject: "Website enquiry: " + d.get("service") + " — " + d.get("name"), text: lines.join("\n") };
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) { status.textContent = "Please fill in the highlighted fields."; return; }
      var m = compose();
      window.location.href = "mailto:" + CONTACT.email +
        "?subject=" + encodeURIComponent(m.subject) + "&body=" + encodeURIComponent(m.text);
      status.textContent = "Your e-mail app has opened with your enquiry. Press send there to reach us. No e-mail app? Use WhatsApp or call " + CONTACT.phoneDisplay + ".";
    });

    var wa = document.getElementById("send-whatsapp");
    if (wa) {
      wa.addEventListener("click", function () {
        if (!validate()) { status.textContent = "Please fill in the highlighted fields."; return; }
        var m = compose();
        window.open("https://wa.me/" + CONTACT.whatsapp + "?text=" + encodeURIComponent(m.subject + "\n\n" + m.text), "_blank", "noopener");
        status.textContent = "WhatsApp has opened with your enquiry. Press send there to reach us.";
      });
    }

    form.querySelectorAll("input, select, textarea").forEach(function (el) {
      el.addEventListener("input", function () { el.closest(".field").classList.remove("invalid"); });
    });
  }
})();
