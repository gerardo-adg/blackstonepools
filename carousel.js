(() => {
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
})();
