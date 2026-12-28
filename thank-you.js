(() => {
  const cfg = window.FUNNEL_CONFIG || {};
  if (cfg.privacyUrl) { document.querySelector("#privacy").href = cfg.privacyUrl; document.querySelector("#privacyWrap").hidden = false; }

  let lead;
  try { lead = JSON.parse(sessionStorage.getItem("lead")); } catch {}
  if (!lead) return;
  document.querySelector("#who").textContent = ", " + lead.name;
  if (!cfg.webhookUrl) document.querySelector("#preview").hidden = false;
  // Count the lead once: not on refresh, and not for people who just open this page
  if (lead.sent && window.fbq) {
    fbq("track", "Lead", { content_name: lead.project });
    try { sessionStorage.setItem("lead", JSON.stringify({ ...lead, sent: false })); } catch {}
  }
})();
