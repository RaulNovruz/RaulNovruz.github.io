(() => {
  "use strict";

  if (document.body.dataset.oceanExperience !== "shore-descent") return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const anchor = document.getElementById("anchor-drop");
  const spotlight = document.getElementById("sonar-spotlight");
  const toast = document.getElementById("expedition-toast");
  const lockForm = document.getElementById("lock-form");
  const lock = document.getElementById("iron-lock");
  const lockMessage = document.getElementById("lock-message");
  const strikeIndicators = [...document.querySelectorAll("#lock-strikes i")];
  const lockChest = document.querySelector(".lock-chest");
  const gateState = { mode: "AND", a: false, b: false };
  let strikes = 0;
  let lockUnlocked = false;
  let toastTimer = 0;
  let sonarTimer = 0;
  let navigationTimer = 0;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3600);
  }

  function burst(button) {
    button.classList.remove("is-bursting");
    void button.offsetWidth;
    button.classList.add("is-bursting");
    window.setTimeout(() => button.classList.remove("is-bursting"), 900);
  }

  function openTreasure(button) {
    button.classList.remove("is-unlocking");
    button.classList.add("is-open");
    button.setAttribute("aria-expanded", "true");
    button.disabled = true;
    burst(button);

    const depth = button.dataset.unlockDepth;
    if (depth) {
      const content = document.querySelector(`[data-unlock-content="${depth}"]`);
      const status = button.closest(".career-relic")?.querySelector(".relic-status");
      if (content) content.hidden = false;
      if (status) status.textContent = "RELICS SECURED · RECORD UNLOCKED";
      button.setAttribute("aria-label", `Career record at ${Number(depth).toLocaleString()} meters unlocked`);
    }

    if (button === lockChest) {
      const reward = document.getElementById("lock-reward");
      if (reward) reward.hidden = false;
      button.setAttribute("aria-label", "Treasure chest opened, archive unlocked");
      button.querySelector(".chest-caption")?.replaceChildren(document.createTextNode("ARCHIVE OPEN"));
    }
  }

  function unlockCareerRecord(button) {
    if (button.dataset.unlockStarted === "true") return;
    button.dataset.unlockStarted = "true";
    button.classList.add("is-unlocking");
    const status = button.closest(".career-relic")?.querySelector(".relic-status");
    if (status) status.textContent = "DEPTH REACHED · CHEST RESONATING";
    const delay = reducedMotion ? 30 : 1600;
    window.setTimeout(() => {
      openTreasure(button);
      showToast(`Career record unlocked at ${Number(button.dataset.unlockDepth).toLocaleString()}m.`);
    }, delay);
  }

  function strikeLock() {
    strikes += 1;
    strikeIndicators.forEach((indicator, index) => indicator.classList.toggle("is-struck", index < strikes));
    const lockLabel = `${strikes} of 4 strikes`;
    const strikeList = document.getElementById("lock-strikes");
    if (strikeList) strikeList.setAttribute("aria-label", lockLabel);
    lock.classList.remove("is-striking", "strike-2", "strike-3");
    void lock.offsetWidth;
    lock.classList.add("is-striking");
    if (strikes > 1) lock.classList.add(`strike-${strikes}`);

    if (strikes >= 4) {
      lock.classList.add("is-broken");
      lockUnlocked = true;
      lockMessage.textContent = "Fourth strike. The shackle gives way; the archive is open.";
      openTreasure(lockChest);
      showToast("The four-strike lock broke open. The archive is yours.");
      return;
    }

    lockMessage.textContent = `Wrong code. Strike ${strikes} of 4; ${4 - strikes} ${4 - strikes === 1 ? "strike" : "strikes"} remain.`;
  }

  function updateGate() {
    const output = gateState.mode === "AND" ? gateState.a && gateState.b : gateState.a || gateState.b;
    const led = document.querySelector(".gate-led");
    const outputLabel = document.getElementById("gate-output");
    if (led) {
      led.dataset.state = output ? "on" : "off";
      led.setAttribute("aria-label", `LED output ${output ? "on" : "off"}`);
    }
    if (outputLabel) outputLabel.textContent = `OUTPUT: ${output ? "ON" : "OFF"} · ${gateState.mode} GATE`;
    document.querySelectorAll("[data-gate-input]").forEach((button) => {
      const input = button.dataset.gateInput;
      button.setAttribute("aria-pressed", String(gateState[input]));
      const value = button.querySelector("strong");
      if (value) value.textContent = gateState[input] ? "ON" : "OFF";
    });
    document.querySelectorAll("[data-gate-mode]").forEach((button) => {
      const selected = button.dataset.gateMode === gateState.mode;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  document.querySelectorAll("[data-gate-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      gateState.mode = button.dataset.gateMode;
      updateGate();
    });
  });
  document.querySelectorAll("[data-gate-input]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = button.dataset.gateInput;
      gateState[input] = !gateState[input];
      updateGate();
    });
  });
  updateGate();

  if (lockForm) {
    lockForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const codeInput = document.getElementById("lock-code");
      if (lockUnlocked || strikes >= 4) return;
      if (codeInput.value === "1101") {
        lockUnlocked = true;
        lock.classList.add("is-broken");
        lockMessage.textContent = "Correct course code. The shackle releases.";
        openTreasure(lockChest);
        showToast("Code accepted. The archive is open.");
        return;
      }

      strikeLock();
      codeInput.value = "";
      codeInput.focus();
    });
  }

  document.addEventListener("ocean:depth", (event) => {
    const depth = event.detail?.depth;
    if (!Number.isFinite(depth)) return;
    document.querySelectorAll("[data-unlock-depth]").forEach((button) => {
      if (depth >= Number(button.dataset.unlockDepth)) unlockCareerRecord(button);
    });
  });

  document.addEventListener("click", (event) => {
    const treasure = event.target.closest("[data-treasure]");
    if (treasure) {
      if (treasure === lockChest && !lockUnlocked) {
        showToast("The lockbox is sealed. Solve the four-digit course-code challenge first.");
      } else if (treasure.dataset.unlockDepth && treasure.dataset.unlockStarted !== "true") {
        showToast(`This career chest unlocks at ${Number(treasure.dataset.unlockDepth).toLocaleString()}m.`);
      } else if (!treasure.classList.contains("is-open")) {
        treasure.classList.add("is-open");
        treasure.setAttribute("aria-expanded", "true");
        burst(treasure);
        if (treasure.classList.contains("clam-trigger")) {
          treasure.querySelector("span:not(.burst-particles)")?.replaceChildren(document.createTextNode("Pearl revealed"));
          showToast("A pearl from the shelf.");
        }
      }
    }

    const link = event.target.closest("a[data-anchor-nav]");
    if (!link || !anchor || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === "_blank") return;
    const target = document.querySelector(link.hash);
    if (!target) return;
    event.preventDefault();
    const bounds = link.getBoundingClientRect();
    anchor.style.left = `${bounds.left + bounds.width / 2}px`;
    anchor.classList.remove("is-dropping");
    void anchor.offsetWidth;
    anchor.classList.add("is-dropping");
    window.clearTimeout(navigationTimer);
    navigationTimer = window.setTimeout(() => {
      target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      if (window.location.hash !== link.hash) window.history.replaceState(null, "", link.hash);
    }, reducedMotion ? 25 : 500);
  });

  const profilePhoto = document.querySelector(".profile-photo");
  if (profilePhoto) {
    const showFallback = () => {
      profilePhoto.hidden = true;
      const fallback = profilePhoto.parentElement.querySelector(".profile-fallback");
      if (fallback) fallback.hidden = false;
    };
    profilePhoto.addEventListener("error", showFallback, { once: true });
    if (profilePhoto.complete && profilePhoto.naturalWidth === 0) showFallback();
  }

  function updateSpotlight(event) {
    if (!spotlight) return;
    const x = event.clientX ?? window.innerWidth / 2;
    const y = event.clientY ?? window.innerHeight / 2;
    spotlight.style.setProperty("--spot-x", `${x}px`);
    spotlight.style.setProperty("--spot-y", `${y}px`);
  }

  function activateSonar() {
    if (!spotlight) return;
    spotlight.classList.add("is-active");
    window.clearTimeout(sonarTimer);
    for (let index = 0; index < 3; index += 1) {
      const ripple = document.createElement("span");
      ripple.className = "sonar-ripple";
      ripple.style.setProperty("--spot-x", spotlight.style.getPropertyValue("--spot-x") || "50%");
      ripple.style.setProperty("--spot-y", spotlight.style.getPropertyValue("--spot-y") || "50%");
      document.body.append(ripple);
      ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    }
    sonarTimer = window.setTimeout(() => spotlight.classList.remove("is-active"), 8500);
  }

  document.addEventListener("pointermove", updateSpotlight, { passive: true });
  document.addEventListener("ocean:sonar", activateSonar);
})();
