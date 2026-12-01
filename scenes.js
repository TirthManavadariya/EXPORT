const page = document.documentElement;
const motionButton = document.querySelector(".motion-toggle");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const pinSupported = window.matchMedia("(min-width: 54em) and (min-height: 42em)");

const heroScene = document.querySelector(".hero");
const yard = document.querySelector(".yard-scene");
const yardStage = yard.querySelector(".yard-stage");
const services = document.querySelector(".services-scene");
const servicesStage = services.querySelector(".services-stage");
const rail = document.getElementById("service-cards");
const controls = services.querySelector(".rail-controls");
const previous = controls.querySelector(".rail-prev");
const next = controls.querySelector(".rail-next");
const ocean = document.querySelector(".ocean-scene");
const oceanStage = ocean.querySelector(".ocean-stage");
const oceanPath = ocean.querySelector(".ocean-reveal");
const oceanMarker = ocean.querySelector(".ocean-marker");
const pathLength = oceanPath.getTotalLength();
const steps = [...ocean.querySelectorAll(".process-steps li")];

let paused = false;
let motion = false;
let pinned = false;
let frame = 0;
let railDistance = 0;

function clamp(value) {
  return Math.max(0, Math.min(value, 1));
}

function sceneProgress(section, stage) {
  const bounds = section.getBoundingClientRect();
  if (pinned) {
    return clamp(-bounds.top / Math.max(1, bounds.height - stage.offsetHeight));
  }
  return clamp((window.innerHeight * .9 - bounds.top) / (bounds.height * .65 + window.innerHeight * .36));
}

const journeyButton = document.getElementById("play-journey");
const journeyCaption = document.getElementById("journey-caption");
let replayFrame = 0;
let manualJourney = false;

function interval(progress, start, end) {
  return clamp((progress - start) / (end - start));
}

function smooth(value) {
  return value * value * (3 - 2 * value);
}

function yardProgress(progress) {
  const sailing = interval(progress, 0, .36);
  const shipX = -295 * (1 - sailing) ** 1.6;
  const shipY = Math.sin(sailing * Math.PI * 4) * (1 - sailing) * 5;
  const approach = interval(progress, .25, .52);
  const departure = interval(progress, .79, 1);
  const truckX = 310 + 650 * (1 - approach) ** 2 + 580 * departure ** 2;
  const truckY = Math.sin(progress * 190) * (approach * (1 - approach) + departure) * 2;
  const lift = smooth(interval(progress, .40, .51));
  const traverse = smooth(interval(progress, .51, .65));
  const lower = smooth(interval(progress, .65, .75));
  const release = smooth(interval(progress, .75, .82));

  // The same container stays on deck, hangs from the spreader, then rides the trailer.
  const carried = progress >= .75;
  const cargoX = carried ? truckX + 310 : 278 + shipX + 342 * traverse;
  const cargoY = carried ? 215 + truckY : 141 + shipY - 59 * lift + 133 * lower;
  const hookX = 278 + 342 * traverse;
  const engage = smooth(interval(progress, .34, .40));
  const hookY = 78 + 63 * engage - 59 * lift + 133 * lower - 129 * release;
  const props = {
    "--ship-x": shipX, "--ship-y": shipY, "--truck-x": truckX, "--truck-y": truckY,
    "--cargo-x": cargoX, "--cargo-y": cargoY, "--hook-x": hookX, "--hook-y": hookY,
  };
  for (const [key, value] of Object.entries(props)) yardStage.style.setProperty(key, value + "px");
  yardStage.style.setProperty("--rope-scale", String((hookY - 60) / 100));
  yardStage.style.setProperty("--sea-opacity", String(.88 * (1 - smooth(interval(progress, .25, .63)))));
  const caption = progress < .36 ? "Ocean freight · Foshan to India"
    : progress < .75 ? "Indian port · Container transfer" : "Road delivery · Morbi";
  if (journeyCaption.textContent !== caption) journeyCaption.textContent = caption;
}

function stopReplay() {
  cancelAnimationFrame(replayFrame);
  replayFrame = 0;
  manualJourney = false;
  journeyButton.textContent = "Replay journey";
}

journeyButton.addEventListener("click", () => {
  if (!motion) return;
  if (replayFrame) {
    cancelAnimationFrame(replayFrame);
    replayFrame = 0;
    journeyButton.textContent = "Replay journey";
    return;
  }
  manualJourney = true;
  journeyButton.textContent = "Pause journey";
  const start = performance.now();
  function tick(now) {
    const progress = clamp((now - start) / 8500);
    yardProgress(progress);
    if (progress < 1) replayFrame = requestAnimationFrame(tick);
    else {
      replayFrame = 0;
      journeyButton.textContent = "Replay journey";
    }
  }
  replayFrame = requestAnimationFrame(tick);
});

function oceanProgress(progress) {
  const draw = clamp((progress - .035) / .89);
  const point = oceanPath.getPointAtLength(draw * pathLength);
  oceanMarker.setAttribute("transform", "translate(" + point.x + " " + point.y + ")");
  oceanStage.style.setProperty("--ocean-dash", String(1 - draw));
  oceanStage.style.setProperty("--marker-opacity", String(clamp(draw * 15)));
  oceanStage.style.setProperty("--ocean-shift", -12 * progress + "px");
  steps.forEach((step, index) => step.classList.toggle("step-lit", progress >= .13 + index * .235));
}

function updateControls() {
  previous.disabled = rail.scrollLeft < 3;
  next.disabled = rail.scrollLeft >= railDistance - 3;
}

function animateScenes() {
  frame = 0;
  if (!motion) return;
  const heroBounds = heroScene.getBoundingClientRect();
  heroScene.style.setProperty("--hero-shift", Math.max(0, Math.min(-heroBounds.top, heroBounds.height)) * .2 + "px");
  if (!manualJourney) yardProgress(sceneProgress(yard, yardStage));
  oceanProgress(sceneProgress(ocean, oceanStage));
  if (pinned && railDistance) {
    rail.scrollLeft = sceneProgress(services, servicesStage) * railDistance;
    updateControls();
  }
}

function requestFrame() {
  if (motion && !frame) frame = window.requestAnimationFrame(animateScenes);
}

function measureRail() {
  railDistance = Math.max(0, rail.scrollWidth - rail.clientWidth);
  services.style.minHeight = pinned ? "calc(100svh + " + Math.ceil(Math.min(railDistance * .62, 1450)) + "px)" : "";
  updateControls();
  requestFrame();
}

function moveRail(direction) {
  const [firstCard, secondCard] = rail.children;
  const stride = secondCard.offsetLeft - firstCard.offsetLeft;
  const target = Math.max(0, Math.min(railDistance, rail.scrollLeft + stride * direction));
  if (pinned && railDistance) {
    const bounds = services.getBoundingClientRect();
    const distance = Math.max(0, bounds.height - servicesStage.offsetHeight);
    window.scrollTo({ top: window.scrollY + bounds.top + (target / railDistance) * distance, behavior: "smooth" });
  } else {
    rail.scrollTo({ left: target, behavior: motion ? "smooth" : "instant" });
  }
}

const sceneObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries, observer) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add("reveal-pending");
        observer.unobserve(target);
      }
    }, { threshold: .2 })
  : null;

for (const [index, item] of [...document.querySelectorAll("[data-reveal], .benefit")].entries()) {
  item.style.setProperty("--reveal-delay", (index % 4) * 45 + "ms");
  sceneObserver?.observe(item);
}

function updateMotion() {
  motion = !paused && !reduceMotion.matches;
  stopReplay();
  journeyButton.hidden = !motion;
  pinned = motion && pinSupported.matches;
  page.classList.toggle("cinematic", pinned);
  page.classList.toggle("motion-paused", paused);
  motionButton.setAttribute("aria-label", paused ? "Resume site animations" : "Pause site animations");
  motionButton.querySelector("use").setAttribute("href", paused ? "#i-play" : "#i-pause");

  if (!motion) {
    heroScene.style.removeProperty("--hero-shift");
    yardProgress(.75);
    oceanProgress(1);
  }

  measureRail();
}

motionButton.addEventListener("click", () => {
  paused = !paused;
  updateMotion();
});
reduceMotion.addEventListener("change", updateMotion);
pinSupported.addEventListener("change", updateMotion);
previous.addEventListener("click", () => moveRail(-1));
next.addEventListener("click", () => moveRail(1));
rail.addEventListener("scroll", updateControls, { passive: true });
rail.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  moveRail(event.key === "ArrowLeft" ? -1 : 1);
});

motionButton.hidden = false;
controls.hidden = false;
window.addEventListener("scroll", () => {
  if (manualJourney) stopReplay();
  requestFrame();
}, { passive: true });
window.addEventListener("resize", measureRail);
window.addEventListener("load", measureRail);
document.fonts?.ready.then(measureRail);
updateMotion();