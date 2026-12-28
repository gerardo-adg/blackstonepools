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

  if (cfg.privacyUrl) { $("#privacy").href = cfg.privacyUrl; $("#privacyWrap").hidden = false; }

  function show(n) {
    clearTimeout(advance);
    current = n;
    steps.forEach((s) => (s.hidden = +s.dataset.step !== n));
    const bar = $("#progress");
    bar.setAttribute("aria-valuenow", n);
    $("#stepLabel").textContent = `Step ${n} of 4`;
    bar.querySelectorAll("i").forEach((el, i) => el.classList.toggle("on", i < n));
    // From step 2 on, start at the form so phones don't show the headline again
    if (n > 1) $(".card").scrollIntoView();
    else scrollTo(0, 0);
    steps[n - 1].querySelector("h1").focus({ preventScroll: true });
  }
  const go = (n) => { history.pushState({ step: n }, ""); show(n); };
  history.replaceState({ step: 1 }, "");
  addEventListener("popstate", (e) => show((e.state && e.state.step) || 1));
  // Coming back from the thank-you page starts a fresh form
  addEventListener("pageshow", (e) => { if (e.persisted && answers.sent) location.reload(); });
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
      // Netlify Forms keeps a copy on the host; the webhook (if set) sends it to the CRM.
      // The lead counts as received if either one accepts it.
      const sends = [];
      const post = (url, body) => fetch(url, { method: "POST", body }).then((res) => {
        if (!res.ok) throw new Error(res.status);
      });
      if (location.protocol !== "file:") sends.push(post("/", payload));
      if (cfg.webhookUrl) sends.push(post(cfg.webhookUrl, payload));
      const sent = sends.length > 0;
      if (sent) await Promise.any(sends);

      // Kept in the browser, not the address bar, so no personal details end up in the URL
      try {
        sessionStorage.setItem("lead", JSON.stringify({
          name: data.name.trim().split(/\s+/)[0],
          project: answers.project,
          sent
        }));
      } catch {}
      answers.sent = true;
      location.assign("thank-you.html");
    } catch {
      error.textContent = "That didn't send. Please try again, or call or text (530) 441-2230.";
      error.hidden = false;
      button.disabled = false;
    }
  });
})();
