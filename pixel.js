(() => {
  const cfg = window.FUNNEL_CONFIG || {};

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
})();
