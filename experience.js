(() => {
  const body = document.body;
  const intro = document.getElementById("intro");
  const skip = document.querySelector(".skip-intro");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let timer;
  function finishIntro() {
    clearTimeout(timer);
    body.classList.remove("intro-active");
    intro.inert = true;
    if (!body.classList.contains("splash-active")) document.getElementById("main").focus({ preventScroll: true });
  }
  function playIntro() {
    clearTimeout(timer);
    if (reduced.matches) { finishIntro(); return; }
    intro.inert = false;
    body.classList.add("intro-active");
    intro.querySelectorAll(".intro-moon,.intro-cloud,.intro-title").forEach(el => {
      el.getAnimations().forEach(animation => { animation.cancel(); animation.play(); });
    });
    timer = setTimeout(finishIntro, 4800);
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
  const background = Array.from(body.children).filter(el => el !== splash && el.tagName !== "SCRIPT");
  splash.hidden = false;
  body.classList.add("splash-active");
  background.forEach(el => { el.inert = true; });
  enter.focus();
  enter.addEventListener("click", () => {
    // Start playback within the click gesture to satisfy browser audio policies.
    audio.play().then(() => {
      status.textContent = "";
      updateSound();
    }).catch(() => {
      updateSound();
      status.textContent = "Soundtrack could not start. Use Enable music to try again.";
    });
    playIntro();
    splash.hidden = true;
    body.classList.remove("splash-active");
    background.forEach(el => { el.inert = false; });
    if (!reduced.matches) intro.querySelector(".skip-intro").focus();
    else document.getElementById("main").focus();
  }, { once: true });
})();
