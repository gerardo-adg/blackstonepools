(() => {
  const cfg = window.FUNNEL_CONFIG || {};
  const $ = (s) => document.querySelector(s);
  const answers = {};
  const steps = [...document.querySelectorAll(".step")];
  let current = 1;
  let advance; // pending move to the next step

  const conditions = {
    pool: ["Rough, stained or flaking", "Cracked or leaking", "Looks dated", "Not sure"],
    build: ["Empty yard, ready to go", "Yard needs clearing", "Replacing something there now", "Not sure"]
  };

  // Meta Pixel (only loads once an ID is set)
  if (cfg.metaPixelId) {
    const q = window.fbq = function () { q.callMethod ? q.callMethod.apply(q, arguments) : q.queue.push(arguments); };
    q.queue = []; q.loaded = true; q.version = "2.0"; window._fbq = q;
    const s = document.createElement("script");
    s.async = true; s.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(s);
    fbq("init", cfg.metaPixelId);
    fbq("track", "PageView");
  }
  if (cfg.privacyUrl) { $("#privacy").href = cfg.privacyUrl; $("#privacyWrap").hidden = false; }

  function show(n) {
    clearTimeout(advance);
    current = n;
    steps.forEach((s) => (s.hidden = +s.dataset.step !== n));
    const bar = $("#progress");
    bar.hidden = n > 4;
    $("#hero").hidden = n > 4;
    bar.setAttribute("aria-valuenow", Math.min(n, 4));
    $("#stepLabel").textContent = `Step ${Math.min(n, 4)} of 4`;
    bar.querySelectorAll("i").forEach((el, i) => el.classList.toggle("on", i < n));
    // From step 2 on, start at the form so phones don't show the headline again
    if (n > 1 && n < 5) $(".card").scrollIntoView();
    else scrollTo(0, 0);
    steps[n - 1].querySelector("h1").focus({ preventScroll: true });
  }
  const go = (n) => { history.pushState({ step: n }, ""); show(n); };
  history.replaceState({ step: 1 }, "");
  addEventListener("popstate", (e) => {
    const n = (e.state && e.state.step) || 1;
    show(answers.sent ? 5 : n);
  });
  document.querySelectorAll(".back").forEach((b) => b.addEventListener("click", () => history.back()));

  function setConditions() {
    const build = answers.project === "New build";
    $("#conditionTitle").textContent = build ? "What's in the backyard now?" : "What shape is your pool in?";
    const box = $('[data-q="condition"]');
    box.replaceChildren(...conditions[build ? "build" : "pool"].map((v) => {
      const b = document.createElement("button");
      b.type = "button"; b.dataset.v = b.textContent = v;
      b.setAttribute("aria-pressed", "false");
      return b;
    }));
    delete answers.condition;
  }

  document.querySelectorAll("[data-q]").forEach((group) => {
    group.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const key = group.dataset.q;
      const changed = answers[key] !== btn.dataset.v;
      answers[key] = btn.dataset.v;
      group.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === btn));
      // One question per step, so a tap moves straight on
      if (key === "project" && changed) setConditions();
      // Hold briefly so the turquoise fill is seen; a second tap just replaces the choice
      clearTimeout(advance);
      advance = setTimeout(() => go(current + 1), 350);
    });
  });

  document.querySelectorAll(".carousel").forEach((carousel) => {
    const track = carousel.querySelector(".track");
    const [prev, next] = carousel.querySelectorAll(".arrows button");
    const update = () => {
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 4;
    };
    carousel.querySelectorAll(".arrows button").forEach((b) => b.addEventListener("click", () => {
      const slide = track.firstElementChild.offsetWidth + 10; // 10px gap
      track.scrollBy({ left: slide * b.dataset.dir, behavior: "smooth" });
    }));
    track.addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
  });

  $("#lead").addEventListener("input", (e) => {
    e.target.removeAttribute("aria-invalid");
    $("#error").hidden = true;
  });

  $("#lead").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const error = $("#error");
    const button = form.querySelector("[type=submit]");
    const data = Object.fromEntries(new FormData(form));
    const digits = (data.phone || "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
    const bad = {
      name: !data.name.trim(),
      phone: digits.length !== 10,
      city: !data.city.trim(),
      email: data.email && !form.email.checkValidity()
    };
    Object.entries(bad).forEach(([k, v]) => form[k].setAttribute("aria-invalid", !!v));
    const first = Object.keys(bad).find((k) => bad[k]);
    if (first) {
      error.textContent = first === "phone" ? "Please enter a 10-digit phone number." : `Please check your ${first}.`;
      error.hidden = false;
      form[first].focus();
      return;
    }
    error.hidden = true;
    button.disabled = true;

    const params = new URLSearchParams(location.search);
    const payload = new URLSearchParams({
      ...data,
      phone: "+1" + digits,
      sms_consent: data.sms_consent || "no",
      project: answers.project,
      condition: answers.condition,
      timeline: answers.timeline,
      source: "quiz-funnel",
      page: location.href
    });
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"]
      .forEach((k) => params.has(k) && payload.set(k, params.get(k)));

    try {
      if (cfg.webhookUrl) {
        const res = await fetch(cfg.webhookUrl, { method: "POST", body: payload });
        if (!res.ok) throw new Error(res.status);
        if (window.fbq) fbq("track", "Lead", { content_name: answers.project });
      } else {
        $("#preview").hidden = false;
      }
      answers.sent = true;
      $("#who").textContent = ", " + data.name.trim().split(/\s+/)[0];
      go(5);
    } catch {
      error.textContent = "That didn't send. Please try again, or call or text (530) 441-2230.";
      error.hidden = false;
      button.disabled = false;
    }
  });
})();
