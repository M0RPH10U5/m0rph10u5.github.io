(() => {
  const body = document.body;
  const intro = document.getElementById("intro");
  const skip = document.querySelector(".skip-intro");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let timer;
  function finishIntro() {
    clearTimeout(timer);
    body.classList.remove("intro-active");
    intro.hidden = true;
    intro.inert = true;
    document.getElementById("main").focus({ preventScroll: true });
  }
  function playIntro() {
    clearTimeout(timer);
    if (reduced.matches) { finishIntro(); return; }
    // Schedule the exit before starting any visual effects.
    timer = setTimeout(finishIntro, 4800);
    intro.hidden = false;
    intro.inert = false;
    body.classList.remove("intro-active");
    // Restart CSS animations without relying on the Web Animations API.
    void intro.offsetWidth;
    body.classList.add("intro-active");
  }
  skip.addEventListener("click", finishIntro);
  document.getElementById("replay").addEventListener("click", playIntro);
  document.querySelectorAll("[data-world-choice]").forEach(button => {
    button.addEventListener("click", () => {
      body.dataset.world = button.dataset.worldChoice;
      document.querySelectorAll("[data-world-choice]").forEach(b =>
        b.setAttribute("aria-pressed", String(b === button)));
    });
  });
  const audio = document.getElementById("soundtrack");
  const toggle = document.getElementById("sound-toggle");
  const status = document.getElementById("sound-status");
  const file = document.getElementById("track-file");
  let localUrl;
  // Put your album track at assets/After the Fall.ogg, or choose a local file.
  const defaultTrack = "assets/After the Fall.ogg";
  audio.volume = 0.35;
  document.getElementById("volume").addEventListener("input", event => {
    audio.volume = Number(event.target.value) / 100;
  });
  function updateSound() {
    toggle.textContent = audio.paused ? "♪ Enable music" : "♪ Pause music";
    toggle.setAttribute("aria-pressed", String(!audio.paused));
  }
  toggle.addEventListener("click", async () => {
    if (!audio.paused) { audio.pause(); return; }
    if (!audio.getAttribute("src")) audio.src = defaultTrack;
    try { await audio.play(); status.textContent = ""; }
    catch { status.textContent = "Add an album track or choose a local file."; updateSound(); }
  });
  file.addEventListener("change", () => {
    if (!file.files.length) return;
    audio.pause();
    if (localUrl) URL.revokeObjectURL(localUrl);
    localUrl = URL.createObjectURL(file.files[0]);
    audio.src = localUrl;
    status.textContent = "Track ready. Press Enable music to play.";
  });
  audio.addEventListener("play", updateSound);
  audio.addEventListener("pause", updateSound);
  const splash = document.getElementById("entry-splash");
  const enter = document.getElementById("enter-site");
  const background = Array.from(body.children).filter(el =>
    el !== splash && el.tagName !== "SCRIPT" && el.tagName !== "NOSCRIPT");
  background.forEach(el => { el.inert = true; });
  enter.focus();
  enter.addEventListener("click", () => {
    // Dismiss the splash first, even if playback or animation fails.
    splash.style.setProperty("display", "none", "important");
    splash.remove();
    body.classList.remove("splash-active");
    background.forEach(el => { el.inert = false; });
    try {
      audio.play().then(() => {
        status.textContent = "";
        updateSound();
      }).catch(() => {
        updateSound();
        status.textContent = "Soundtrack could not start. Use Enable music to try again.";
      });
    } catch (error) {
      status.textContent = "Soundtrack could not start. Use Enable music to try again.";
    }
    try {
      playIntro();
      if (!reduced.matches) skip.focus({ preventScroll: true });
    } catch (error) {
      console.error("Intro could not start:", error);
      finishIntro();
    }
  }, { once: true });
})();
