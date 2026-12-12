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
  const chainBarrier = document.getElementById("chain-barrier");
  const chainDebris = document.getElementById("chain-debris-layer");
  const barrierShockwave = document.getElementById("barrier-shockwave");
  const lockStrikeButton = document.getElementById("lock-strike-button");
  const chestGlare = document.querySelector(".chest-glare-burst");
  const submarineLink = document.getElementById("submarine-link-toggle");
  const submarineDetails = document.getElementById("submarine-link-details");
  const submarineLinkState = document.getElementById("submarine-link-state");
  const pilotBuyButton = document.getElementById("pilot-sub-buy");
  const pilotStatus = document.getElementById("pilot-sub-status");
  const pilotCraft = document.getElementById("pilot-sub-craft");
  const pilotControls = document.getElementById("pilot-sub-controls");
  const gateState = { mode: "AND", a: false, b: false };
  let lastDepth = Number(document.getElementById("depth-value")?.textContent.replace(/\D/g, "")) || 0;
  let strikes = 0;
  let lockUnlocked = false;
  let toastTimer = 0;
  let sonarTimer = 0;
  let navigationTimer = 0;
  let activeProjectPanel = null;
  let activeProjectChest = null;
  let activeCareerPanel = null;
  let careerExitFrame = 0;
  let careerExitTimer = 0;
  let releaseDepthScroll = null;
  let depthLockTarget = null;
  const pilotStorageKey = "shore-descent-mini-sub-owned";
  const pilotKeys = new Set();
  let pilotOwned = false;
  let pilotActive = false;
  let pilotX = 0;
  let pilotFrame = 0;
  let pilotLastFrameTime = 0;
  let pilotLastSoundTime = 0;
  let pilotLastWakeTime = 0;
  let pilotLastSplashSoundTime = 0;
  let pilotY = 0;
  let pilotPreviousScrollY = window.scrollY;
  let pilotDriftTimer = 0;
  try {
    pilotOwned = window.localStorage.getItem(pilotStorageKey) === "true";
  } catch (error) {
    console.warn("Could not read the saved mini-sub purchase.", error);
  }
  const soundEngine = window.OceanSoundEngine;

  function playSound(name, options) {
    soundEngine?.play(name, options);
  }

  function updatePilotUpgrade() {
    if (!pilotBuyButton) return;
    const balance = window.OceanWallet?.getBalance() || 0;
    pilotBuyButton.disabled = pilotActive || (!pilotOwned && balance < Number(pilotBuyButton.dataset.pilotCost));
    pilotBuyButton.textContent = pilotActive
      ? "MINI-SUB DEPLOYED"
      : pilotOwned ? "DEPLOY MINI-SUB · OWNED" : "BUY MINI-SUB · 1,000 COINS";
    if (!pilotStatus) return;
    if (pilotActive) {
      pilotStatus.textContent = "Remote controls active. Use W/S to dive or ascend and A/D to steer.";
    } else if (pilotOwned) {
      pilotStatus.textContent = "Mini-sub owned. Deploy it here for free whenever you are ready.";
    } else {
      pilotStatus.textContent = balance >= 1000
        ? "Salvage funds secured. Purchase the remote mini-sub for 1,000 coins."
        : `Earn ${Math.max(0, 1000 - balance).toLocaleString()} more coins to unlock the 1,000-coin mini-sub.`;
    }
  }

  function activatePilotSub() {
    if (!pilotOwned || pilotActive || !pilotCraft || !pilotControls) return;
    pilotActive = true;
    pilotCraft.hidden = false;
    pilotCraft.setAttribute("aria-hidden", "false");
    pilotControls.hidden = false;
    pilotX = 0;
    pilotY = 0;
    pilotPreviousScrollY = window.scrollY;
    pilotCraft.style.setProperty("--pilot-x", "0px");
    pilotCraft.style.setProperty("--pilot-y", "0px");
    pilotCraft.classList.add("is-deployed");
    playSound("sub-start");
    updatePilotUpgrade();
  }

  function deactivatePilotSub() {
    if (!pilotActive) return;
    pilotActive = false;
    pilotKeys.clear();
    if (pilotFrame) window.cancelAnimationFrame(pilotFrame);
    pilotFrame = 0;
    pilotLastFrameTime = 0;
    window.clearTimeout(pilotDriftTimer);
    pilotDriftTimer = 0;
    pilotCraft.hidden = true;
    pilotCraft.setAttribute("aria-hidden", "true");
    pilotCraft.classList.remove("is-deployed", "is-steering-left", "is-gliding", "is-diving", "is-rising");
    pilotCraft.style.setProperty("--pilot-pitch", "0deg");
    pilotControls.hidden = true;
    playSound("sub-stop");
    updatePilotUpgrade();
  }

  function spawnPilotWake(steer, dive) {
    if (reducedMotion || !pilotCraft) return;
    const bounds = pilotCraft.getBoundingClientRect();
    const side = steer ? -Math.sign(steer) : (Math.random() < 0.5 ? -1 : 1);
    for (let index = 0; index < 2; index += 1) {
      const particle = document.createElement("span");
      particle.className = "pilot-wake-particle";
      particle.setAttribute("aria-hidden", "true");
      particle.style.left = `${bounds.left + bounds.width / 2 + side * (38 + index * 9)}px`;
      particle.style.top = `${bounds.top + bounds.height / 2 + (dive ? -10 : 10) + (Math.random() - 0.5) * 16}px`;
      particle.style.setProperty("--wake-x", `${side * (18 + Math.random() * 22)}px`);
      particle.style.setProperty("--wake-y", `${(Math.random() - 0.5) * 30}px`);
      document.body.append(particle);
      particle.addEventListener("animationend", () => particle.remove(), { once: true });
    }
  }

  function scrollPilotPage(distance) {
    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollBy(0, distance);
    root.style.scrollBehavior = previousScrollBehavior;
  }

  function animatePilotSub(timestamp) {
    pilotFrame = 0;
    if (!pilotActive || pilotKeys.size === 0) return;
    const elapsed = pilotLastFrameTime ? Math.min((timestamp - pilotLastFrameTime) / 1000, 0.05) : 0;
    pilotLastFrameTime = timestamp;
    const steer = (pilotKeys.has("d") ? 1 : 0) - (pilotKeys.has("a") ? 1 : 0);
    const dive = (pilotKeys.has("s") ? 1 : 0) - (pilotKeys.has("w") ? 1 : 0);
    const wallPercent = Number(document.body.dataset.trenchZone) || 0;
    const wallInset = window.innerWidth * wallPercent / 100;
    const horizontalLimit = Math.max(0, window.innerWidth / 2 - wallInset - 78);
    pilotX = Math.max(-horizontalLimit, Math.min(horizontalLimit, pilotX + steer * 675 * elapsed));
    pilotCraft.style.setProperty("--pilot-x", `${pilotX}px`);
    pilotCraft.classList.toggle("is-steering-left", steer < 0);
    pilotCraft.classList.toggle("is-gliding", Boolean(dive || steer));
    pilotCraft.classList.toggle("is-diving", dive > 0);
    pilotCraft.classList.toggle("is-rising", dive < 0);
    pilotCraft.style.setProperty("--pilot-pitch", dive > 0 ? "70deg" : dive < 0 ? "-28deg" : "0deg");
    if (dive) scrollPilotPage(dive * 551.25 * elapsed);
    if ((dive || steer) && timestamp - pilotLastWakeTime > 85) {
      spawnPilotWake(steer, dive);
      pilotLastWakeTime = timestamp;
    }
    if ((dive || steer) && timestamp - pilotLastSplashSoundTime > 950) {
      playSound("sub-splash");
      pilotLastSplashSoundTime = timestamp;
    }
    if (timestamp - pilotLastSoundTime > 520) {
      playSound("sub-engine", { dive, steer });
      pilotLastSoundTime = timestamp;
    }
    pilotFrame = window.requestAnimationFrame(animatePilotSub);
  }

  function startPilotMovement(key) {
    if (!pilotActive || !["w", "a", "s", "d"].includes(key)) return;
    pilotKeys.add(key);
    if (!pilotFrame) pilotFrame = window.requestAnimationFrame(animatePilotSub);
  }

  function stopPilotMovement(key) {
    pilotKeys.delete(key);
    if (pilotKeys.size === 0) {
      pilotLastFrameTime = 0;
      pilotCraft?.classList.remove("is-gliding", "is-steering-left", "is-diving", "is-rising");
      pilotCraft?.style.setProperty("--pilot-pitch", "0deg");
    }
  }

  function followPilotScroll() {
    const currentScrollY = window.scrollY;
    if (pilotActive && pilotCraft) {
      const scrollDelta = currentScrollY - pilotPreviousScrollY;
      pilotY = Math.max(-34, Math.min(34, pilotY + Math.max(-10, Math.min(10, scrollDelta * 0.08))));
      pilotCraft.style.setProperty("--pilot-y", `${pilotY}px`);
      window.clearTimeout(pilotDriftTimer);
      pilotDriftTimer = window.setTimeout(() => {
        pilotY = 0;
        pilotCraft?.style.setProperty("--pilot-y", "0px");
      }, 260);
    }
    pilotPreviousScrollY = currentScrollY;
  }

  function emitRarityBurst(animal, button) {
    if (!animal || !button) return;
    const bounds = button.getBoundingClientRect();
    const centerX = bounds.left + bounds.width / 2;
    const centerY = bounds.top + bounds.height / 2;
    const rarity = animal.rarity.toLowerCase();
    const countByRarity = { common: 12, uncommon: 16, rare: 20, epic: 24, mythic: 28, legendary: 34, raullion: 48 };
    const count = reducedMotion ? 0 : countByRarity[rarity] || 12;

    for (let index = 0; index < count; index += 1) {
      const angle = (Math.PI * 2 * index) / count + Math.random() * 0.18;
      const distance = 42 + Math.random() * (rarity === "raullion" ? 155 : 105);
      const particle = document.createElement("span");
      particle.className = `rarity-particle rarity-${rarity}`;
      particle.dataset.rarity = animal.rarity;
      particle.setAttribute("aria-hidden", "true");
      particle.style.left = `${centerX}px`;
      particle.style.top = `${centerY}px`;
      particle.style.setProperty("--particle-x", `${Math.cos(angle) * distance}px`);
      particle.style.setProperty("--particle-y", `${Math.sin(angle) * distance}px`);
      particle.style.setProperty("--particle-color", animal.rarityColor === "rainbow" ? "transparent" : animal.rarityColor);
      document.body.append(particle);
      particle.addEventListener("animationend", () => particle.remove(), { once: true });
    }

    if (!reducedMotion && (rarity === "mythic" || rarity === "raullion")) {
      const flash = document.createElement("div");
      flash.className = `rarity-screen-flash rarity-flash-${rarity}`;
      flash.setAttribute("aria-hidden", "true");
      document.body.append(flash);
      flash.addEventListener("animationend", () => flash.remove(), { once: true });
    }
  }

  function emitShorelineSplash() {
    const layer = document.getElementById("shoreline-splash-layer");
    if (!layer) return;
    playSound("splash");
    if (reducedMotion) return;
    for (let index = 0; index < 34; index += 1) {
      const particle = document.createElement("span");
      const x = Math.random() * 100;
      const y = 16 + Math.random() * 76;
      particle.className = "shore-splash-particle";
      particle.style.left = `${x}vw`;
      particle.style.top = `${y}vh`;
      particle.style.setProperty("--splash-x", `${(Math.random() - 0.5) * 180}px`);
      particle.style.setProperty("--splash-y", `${-35 - Math.random() * 150}px`);
      layer.append(particle);
      particle.addEventListener("animationend", () => particle.remove(), { once: true });
    }
  }

  function getDepthScrollY(element) {
    const section = element?.closest(".depth-section") || document.getElementById("lock");
    return Math.max(0, (section?.getBoundingClientRect().top || 0) + window.scrollY);
  }

  function getBarrierScrollY() {
    return Math.round(getDepthScrollY(lock));
  }

  function scrollInstantlyToBarrier(targetY) {
    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, targetY);
    root.style.scrollBehavior = previousScrollBehavior;
  }

  function isBarrierNestedScroller(target) {
    return target instanceof Element && Boolean(target.closest(".project-panel-content, .career-record-panel"));
  }

  function syncBarrierPosition() {
    if (lockUnlocked) return;
    const targetY = getBarrierScrollY();
    const scrollY = window.scrollY;
    chainBarrier?.classList.toggle("is-active", scrollY >= targetY - 1);
    if (scrollY > targetY + 1) scrollInstantlyToBarrier(targetY);
  }

  function stopWheelAtBarrier(event) {
    if (lockUnlocked || event.deltaY <= 0 || isBarrierNestedScroller(event.target)) return;
    const targetY = getBarrierScrollY();
    const remaining = targetY - window.scrollY;
    if (remaining > 0 && event.deltaY < remaining) return;
    event.preventDefault();
    chainBarrier?.classList.add("is-active");
    if (remaining > 1) scrollInstantlyToBarrier(targetY);
  }

  let barrierTouchY = null;
  function trackBarrierTouchStart(event) {
    barrierTouchY = event.touches.length ? event.touches[0].clientY : null;
  }

  function stopTouchAtBarrier(event) {
    if (lockUnlocked || isBarrierNestedScroller(event.target) || !event.touches.length) return;
    const touchY = event.touches[0].clientY;
    const movingDownPage = barrierTouchY !== null && barrierTouchY > touchY;
    barrierTouchY = touchY;
    if (!movingDownPage) return;
    const targetY = getBarrierScrollY();
    const remaining = targetY - window.scrollY;
    const swipeDistance = Math.max(0, window.innerHeight * 0.9);
    if (remaining > swipeDistance) return;
    event.preventDefault();
    chainBarrier?.classList.add("is-active");
    if (remaining > 1) scrollInstantlyToBarrier(targetY);
  }

  function stopKeyboardAtBarrier(event) {
    if (lockUnlocked || isBarrierNestedScroller(event.target)) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest("button, input, textarea, select, a, [contenteditable='true']")) return;
    const amount = event.key === "End" ? Infinity
      : event.key === "ArrowDown" ? 48
        : ["PageDown", " "].includes(event.key) ? window.innerHeight * 0.9 : 0;
    if (!amount) return;
    const targetY = getBarrierScrollY();
    const remaining = targetY - window.scrollY;
    if (amount < remaining) return;
    event.preventDefault();
    chainBarrier?.classList.add("is-active");
    if (remaining > 1) scrollInstantlyToBarrier(targetY);
  }

  function acquireDepthLock(targetY, allowAscend) {
    if (releaseDepthScroll) return releaseDepthScroll;
    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;
    depthLockTarget = Math.round(targetY);
    root.style.scrollBehavior = "auto";
    document.body.classList.add("is-depth-locked");

    const targetIsPanel = (target) => Boolean(target?.closest(".project-panel-content, .career-record-panel"));
    let lastTouchY = null;
    const trackTouchStart = (event) => {
      if (event.touches.length) lastTouchY = event.touches[0].clientY;
    };
    const resetTouch = () => { lastTouchY = null; };
    const preventScrollInput = (event) => {
      if (targetIsPanel(event.target)) return;
      if (allowAscend) {
        if (event.type === "wheel" && event.deltaY < 0) return;
        if (event.type === "touchmove" && event.touches.length) {
          const touchY = event.touches[0].clientY;
          const movingUpPage = lastTouchY !== null && touchY > lastTouchY;
          lastTouchY = touchY;
          if (movingUpPage) return;
        }
      }
      event.preventDefault();
    };
    const preventPageKeys = (event) => {
      const scrollKey = allowAscend
        ? ["ArrowDown", "PageDown", "End", " "].includes(event.key)
        : ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key);
      const activeControl = event.target.closest("button, input, textarea, select, a");
      if (scrollKey && !activeControl && !targetIsPanel(event.target)) event.preventDefault();
    };
    const clampScroll = () => {
      if (allowAscend ? window.scrollY > depthLockTarget : Math.abs(window.scrollY - depthLockTarget) > 1) {
        window.scrollTo(0, depthLockTarget);
      }
    };
    window.addEventListener("wheel", preventScrollInput, { passive: false });
    window.addEventListener("touchstart", trackTouchStart, { passive: true });
    window.addEventListener("touchmove", preventScrollInput, { passive: false });
    window.addEventListener("touchend", resetTouch, { passive: true });
    document.addEventListener("keydown", preventPageKeys);
    window.addEventListener("scroll", clampScroll, { passive: true });
    if (!allowAscend || window.scrollY > depthLockTarget) window.scrollTo(0, depthLockTarget);

    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      window.removeEventListener("wheel", preventScrollInput);
      window.removeEventListener("touchstart", trackTouchStart);
      window.removeEventListener("touchmove", preventScrollInput);
      window.removeEventListener("touchend", resetTouch);
      document.removeEventListener("keydown", preventPageKeys);
      window.removeEventListener("scroll", clampScroll);
      root.style.scrollBehavior = previousScrollBehavior;
      document.body.classList.remove("is-depth-locked");
      depthLockTarget = null;
      if (releaseDepthScroll === release) releaseDepthScroll = null;
    };
    releaseDepthScroll = release;
    return release;
  }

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

  function showProjectPanel(depth) {
    const panel = document.querySelector(`[data-project-panel="${depth}"]`);
    const chest = document.querySelector(`[data-project-depth="${depth}"]`);
    if (!panel || !chest) return;
    const layout = chest.closest(".project-chest-layout");
    if (!layout) return;
    if (activeProjectPanel && activeProjectPanel !== panel) {
      stopProjectVideo(activeProjectPanel);
      activeProjectPanel.hidden = true;
      activeProjectPanel.classList.remove("is-docked");
      activeProjectChest?.closest(".project-chest-layout")?.classList.remove("has-open-project");
      activeProjectChest?.setAttribute("aria-expanded", "false");
    }
    document.querySelectorAll(".project-panel").forEach((item) => { item.hidden = true; });
    activeProjectPanel = panel;
    activeProjectChest = chest;
    layout.append(panel);
    layout.classList.add("has-open-project");
    panel.classList.add("is-docked");
    panel.hidden = false;
    playSound("panel-open");
    panel.querySelectorAll("iframe[data-video-src]").forEach((frame) => {
      if (frame.dataset.videoLoaded === "true") return;
      frame.src = frame.dataset.videoSrc;
      frame.dataset.videoLoaded = "true";
    });
    chest.setAttribute("aria-expanded", "true");
    panel.querySelector("[data-panel-minimize]")?.focus({ preventScroll: true });
    releaseDepthScroll?.();
  }

  function stopProjectVideo(panel) {
    panel.querySelectorAll('iframe[data-video-loaded="true"]').forEach((frame) => {
      frame.src = "about:blank";
      delete frame.dataset.videoLoaded;
    });
  }

  function minimizeProjectPanel() {
    if (!activeProjectPanel) return;
    stopProjectVideo(activeProjectPanel);
    activeProjectPanel.hidden = true;
    activeProjectPanel.classList.remove("is-docked");
    activeProjectChest?.setAttribute("aria-expanded", "false");
    activeProjectChest?.closest(".project-chest-layout")?.classList.remove("has-open-project");
    activeProjectChest?.focus({ preventScroll: true });
    activeProjectPanel = null;
    activeProjectChest = null;
    releaseDepthScroll?.();
    document.body.classList.remove("is-chest-shaking");
    playSound("panel-close");
  }

  function closeCareerPanel(panel) {
    if (!panel) return;
    window.clearTimeout(careerExitTimer);
    careerExitTimer = 0;
    if (activeCareerPanel === panel) activeCareerPanel = null;
    panel.hidden = true;
    panel.classList.remove("is-revealed", "is-dissipating");
    const trigger = document.querySelector(`[data-unlock-depth="${panel.dataset.unlockContent}"]`);
    if (trigger) {
      trigger.disabled = false;
      trigger.setAttribute("aria-expanded", "false");
      trigger.focus({ preventScroll: true });
    }
    releaseDepthScroll?.();
    playSound("panel-close");
  }

  function updateCareerPanelExit() {
    if (!activeCareerPanel || activeCareerPanel.hidden) return;
    const panel = activeCareerPanel;
    const section = panel.closest("section");
    if (!section) return;
    const bounds = section.getBoundingClientRect();
    const outsideSection = bounds.bottom <= 0 || bounds.top >= window.innerHeight;
    if (!outsideSection) {
      if (careerExitTimer) {
        window.clearTimeout(careerExitTimer);
        careerExitTimer = 0;
        panel.classList.remove("is-dissipating");
      }
      return;
    }
    if (careerExitTimer) return;
    panel.classList.add("is-dissipating");
    careerExitTimer = window.setTimeout(() => {
      careerExitTimer = 0;
      if (activeCareerPanel !== panel || panel.hidden) return;
      const currentBounds = section.getBoundingClientRect();
      if (currentBounds.bottom <= 0 || currentBounds.top >= window.innerHeight) closeCareerPanel(panel);
      else panel.classList.remove("is-dissipating");
    }, 420);
  }

  function scheduleCareerPanelExit() {
    if (careerExitFrame) return;
    careerExitFrame = window.requestAnimationFrame(() => {
      careerExitFrame = 0;
      updateCareerPanelExit();
    });
  }

  window.addEventListener("scroll", scheduleCareerPanelExit, { passive: true });

  function closeOtherCareerPanels(depth) {
    document.querySelectorAll(".career-record-panel:not([hidden])").forEach((panel) => {
      if (panel.dataset.unlockContent !== String(depth)) closeCareerPanel(panel);
    });
  }

  function burstChestGlare(button) {
    if (!chestGlare) return;
    const bounds = button.getBoundingClientRect();
    chestGlare.style.setProperty("--chest-x", `${bounds.left + bounds.width / 2}px`);
    chestGlare.style.setProperty("--chest-y", `${bounds.top + bounds.height / 2}px`);
    chestGlare.classList.remove("is-active");
    void chestGlare.offsetWidth;
    chestGlare.classList.add("is-active");
    window.setTimeout(() => chestGlare.classList.remove("is-active"), 1450);
  }

  function unlockProjectChest(button) {
    const depth = button.dataset.projectDepth;
    if (!depth) return;
    if (button.dataset.projectUnlocked === "true") {
      acquireDepthLock(getDepthScrollY(button));
      showProjectPanel(depth);
      return;
    }
    if (button.dataset.projectUnlockStarted === "true") return;
    button.dataset.projectUnlockStarted = "true";
    button.dataset.hasTriggered = "true";
    playSound("chest");
    acquireDepthLock(getDepthScrollY(button));
    button.disabled = true;
    button.classList.add("is-unlocking");
    const delay = reducedMotion ? 30 : 1400;
    window.setTimeout(() => {
      button.classList.remove("is-unlocking");
      button.classList.add("is-open");
      button.dataset.projectUnlocked = "true";
      button.disabled = false;
      button.setAttribute("aria-label", `Reopen the ${depth} meter project field card`);
      button.setAttribute("aria-expanded", "true");
      button.querySelector(".chest-caption")?.replaceChildren(document.createTextNode("ARCHIVE OPEN"));
      button.classList.add("is-bursting");
      if (!reducedMotion) {
        button.classList.add("is-shaking");
        document.body.classList.add("is-chest-shaking");
      }
      burstChestGlare(button);
      window.setTimeout(() => {
        button.classList.remove("is-shaking", "is-bursting");
        document.body.classList.remove("is-chest-shaking");
        showProjectPanel(depth);
      }, reducedMotion ? 30 : 760);
    }, delay);
  }

  function openTreasure(button) {
    if (button !== lockChest) playSound("chest");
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
    const depth = button.dataset.unlockDepth;
    if (!depth) return;
    closeOtherCareerPanels(depth);
    if (button.dataset.unlockStarted === "true") {
      const existingPanel = document.querySelector(`[data-unlock-content="${depth}"]`);
      if (existingPanel?.hidden) {
        acquireDepthLock(getDepthScrollY(button));
        existingPanel.hidden = false;
        activeCareerPanel = existingPanel;
        window.clearTimeout(careerExitTimer);
        careerExitTimer = 0;
        existingPanel.classList.remove("is-dissipating", "is-revealed");
        void existingPanel.offsetWidth;
        existingPanel.classList.add("is-revealed");
        existingPanel.querySelector("[data-career-close]")?.focus({ preventScroll: true });
        playSound("panel-open");
        releaseDepthScroll?.();
      }
      return;
    }
    button.dataset.unlockStarted = "true";
    button.dataset.hasTriggered = "true";
    acquireDepthLock(getDepthScrollY(button));
    button.classList.add("is-unlocking");
    const status = button.closest(".career-relic")?.querySelector(".relic-status");
    if (status) status.textContent = "DEPTH REACHED · CHEST RESONATING";
    const delay = reducedMotion ? 30 : 1600;
    window.setTimeout(() => {
      openTreasure(button);
      const panel = document.querySelector(`[data-unlock-content="${button.dataset.unlockDepth}"]`);
      panel?.querySelector("[data-career-close]")?.focus({ preventScroll: true });
      if (panel) {
        activeCareerPanel = panel;
        window.clearTimeout(careerExitTimer);
        careerExitTimer = 0;
        panel.classList.remove("is-dissipating");
        panel.classList.add("is-revealed");
        playSound("panel-open");
      }
      releaseDepthScroll?.();
    }, delay);
  }

  function emitChainDebris() {
    if (!chainDebris || reducedMotion) return;
    chainDebris.replaceChildren();
    for (let index = 0; index < 34; index += 1) {
      const link = document.createElement("span");
      link.className = "chain-debris";
      link.style.left = `${Math.random() * 100}%`;
      link.style.top = `${38 + Math.random() * 22}%`;
      link.style.setProperty("--debris-x", `${(Math.random() - 0.5) * 520}px`);
      link.style.setProperty("--debris-y", `${90 + Math.random() * 340}px`);
      link.style.setProperty("--debris-rotate", `${Math.random() * 720 - 360}deg`);
      chainDebris.append(link);
      link.addEventListener("animationend", () => link.remove(), { once: true });
    }
  }

  function breachLock(message) {
    if (lockUnlocked) return;
    lockUnlocked = true;
    lock.classList.add("is-broken");
    chainBarrier?.classList.add("is-shattered");
    const codeInput = document.getElementById("lock-code");
    if (codeInput) codeInput.disabled = true;
    if (lockForm?.querySelector('[type="submit"]')) lockForm.querySelector('[type="submit"]').disabled = true;
    if (lockStrikeButton) lockStrikeButton.disabled = true;
    emitChainDebris();
    barrierShockwave?.classList.remove("is-active");
    if (barrierShockwave && !reducedMotion) {
      void barrierShockwave.offsetWidth;
      barrierShockwave.classList.add("is-active");
      window.setTimeout(() => barrierShockwave.classList.remove("is-active"), 1100);
    }
    document.body.classList.add("is-chest-shaking");
    window.setTimeout(() => document.body.classList.remove("is-chest-shaking"), reducedMotion ? 30 : 720);
    playSound("breach");
    lockMessage.textContent = message;
    openTreasure(lockChest);
    releaseDepthScroll?.();
    syncBarrierPosition();
    showToast("The kilometer chain has shattered. Descent unlocked.");
  }

  function strikeLock() {
    if (lockUnlocked) return;
    strikes += 1;
    if (strikes === 1) playSound("strike");
    strikeIndicators.forEach((indicator, index) => indicator.classList.toggle("is-struck", index < strikes));
    const lockLabel = `${strikes} of 2 strikes`;
    const strikeList = document.getElementById("lock-strikes");
    if (strikeList) strikeList.setAttribute("aria-label", lockLabel);
    lock.classList.remove("is-striking", "strike-1");
    void lock.offsetWidth;
    lock.classList.add("is-striking");
    lock.classList.add(`strike-${strikes}`);
    if (lockStrikeButton) lockStrikeButton.textContent = strikes === 1 ? "STRIKE LOCK · 1 REMAINS" : "LOCK SHATTERED";

    if (strikes >= 2) {
      breachLock("Second strike. The lock and full-width chain shatter; descent is unlocked.");
      return;
    }

    lockMessage.textContent = "Strike one. The lock overheats and fractures; one strike remains.";
  }

  window.addEventListener("scroll", syncBarrierPosition, { passive: true });
  window.addEventListener("scroll", followPilotScroll, { passive: true });
  window.addEventListener("resize", syncBarrierPosition, { passive: true });
  window.addEventListener("wheel", stopWheelAtBarrier, { passive: false });
  window.addEventListener("touchstart", trackBarrierTouchStart, { passive: true });
  window.addEventListener("touchmove", stopTouchAtBarrier, { passive: false });
  window.addEventListener("touchend", () => { barrierTouchY = null; }, { passive: true });
  window.addEventListener("touchcancel", () => { barrierTouchY = null; }, { passive: true });
  window.addEventListener("keydown", stopKeyboardAtBarrier, true);
  syncBarrierPosition();

  const gateSimulator = document.querySelector(".project-gate-simulator");
  if (gateSimulator) {
    const inputBButton = gateSimulator.querySelector('[data-sim-input="b"]');
    const tableBody = gateSimulator.querySelector("[data-truth-table-body]");

    function evaluateGate(a, b) {
      if (gateState.mode === "AND") return a && b;
      if (gateState.mode === "OR") return a || b;
      if (gateState.mode === "NOT") return !a;
      return a !== b;
    }

    function updateGateSimulator() {
      const output = evaluateGate(gateState.a, gateState.b);
      const led = gateSimulator.querySelector("[data-sim-led]");
      const outputLabel = gateSimulator.querySelector("[data-sim-output]");
      if (inputBButton) {
        inputBButton.disabled = gateState.mode === "NOT";
        inputBButton.setAttribute("aria-pressed", String(gateState.b));
        inputBButton.querySelector("strong").textContent = gateState.b ? "ON" : "OFF";
      }
      gateSimulator.querySelector('[data-sim-input="a"]')
        .setAttribute("aria-pressed", String(gateState.a));
      gateSimulator.querySelector('[data-sim-input="a"] strong').textContent = gateState.a ? "ON" : "OFF";
      gateSimulator.querySelectorAll("[data-sim-gate]").forEach((button) => {
        const selected = button.dataset.simGate === gateState.mode;
        button.setAttribute("aria-pressed", String(selected));
      });
      if (led) {
        led.dataset.simLed = output ? "on" : "off";
        led.setAttribute("aria-label", `LED output ${output ? "on" : "off"}`);
      }
      if (outputLabel) outputLabel.textContent = `OUTPUT: ${output ? "ON" : "OFF"} · ${gateState.mode} GATE`;

      if (!tableBody) return;
      const inputs = gateState.mode === "NOT"
        ? [[false, null], [true, null]]
        : [[false, false], [false, true], [true, false], [true, true]];
      tableBody.replaceChildren();
      inputs.forEach(([a, b]) => {
        const row = document.createElement("tr");
        const values = [a ? "1" : "0", b === null ? "—" : b ? "1" : "0", evaluateGate(a, Boolean(b)) ? "1" : "0"];
        values.forEach((value) => {
          const cell = document.createElement("td");
          cell.textContent = value;
          row.append(cell);
        });
        const selected = a === gateState.a && (b === null || b === gateState.b);
        row.classList.toggle("is-active", selected);
        if (selected) row.setAttribute("aria-current", "true");
        tableBody.append(row);
      });
    }

    gateSimulator.querySelectorAll("[data-sim-gate]").forEach((button) => {
      button.addEventListener("click", () => {
        playSound("gate");
        gateState.mode = button.dataset.simGate;
        if (gateState.mode === "NOT") gateState.b = false;
        updateGateSimulator();
      });
    });
    gateSimulator.querySelectorAll("[data-sim-input]").forEach((button) => {
      button.addEventListener("click", () => {
        if (button.disabled) return;
        playSound("gate");
        const input = button.dataset.simInput;
        gateState[input] = !gateState[input];
        updateGateSimulator();
      });
    });
    updateGateSimulator();
  }

  document.querySelectorAll("[data-project-depth]").forEach((button) => {
    button.addEventListener("click", () => unlockProjectChest(button));
  });
  document.querySelectorAll(".mini-sub-trigger").forEach((button) => {
    button.addEventListener("click", () => {
      const dossier = button.closest(".mini-sub-dossier");
      const expanded = dossier.classList.toggle("is-expanded");
      button.setAttribute("aria-expanded", String(expanded));
    });
  });
  pilotBuyButton?.addEventListener("click", () => {
    if (!pilotOwned) {
      const cost = Number(pilotBuyButton.dataset.pilotCost);
      if (!window.OceanWallet?.spend(cost)) {
        updatePilotUpgrade();
        if (pilotStatus) pilotStatus.textContent = "Not enough coins yet. Discover more marine species to earn coins.";
        return;
      }
      pilotOwned = true;
      try {
        window.localStorage.setItem(pilotStorageKey, "true");
      } catch (error) {
        console.warn("Could not save the mini-sub purchase in this browser.", error);
      }
    }
    activatePilotSub();
  });
  document.getElementById("pilot-sub-exit")?.addEventListener("click", deactivatePilotSub);
  window.addEventListener("keydown", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!pilotActive || event.altKey || event.ctrlKey || event.metaKey ||
        target?.closest("input, textarea, select, [contenteditable='true']")) return;
    const key = event.key.toLowerCase();
    if (!["w", "a", "s", "d"].includes(key)) return;
    event.preventDefault();
    startPilotMovement(key);
  });
  window.addEventListener("keyup", (event) => stopPilotMovement(event.key.toLowerCase()));
  window.addEventListener("blur", () => {
    pilotKeys.clear();
    pilotLastFrameTime = 0;
    pilotCraft?.classList.remove("is-gliding", "is-steering-left", "is-diving", "is-rising");
    pilotCraft?.style.setProperty("--pilot-pitch", "0deg");
  });
  document.querySelectorAll("[data-pilot-key]").forEach((button) => {
    const key = button.dataset.pilotKey;
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      startPilotMovement(key);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((eventName) => {
      button.addEventListener(eventName, () => stopPilotMovement(key));
    });
  });
  document.addEventListener("ocean:wallet-updated", updatePilotUpgrade);
  updatePilotUpgrade();
  document.querySelectorAll("[data-panel-minimize]").forEach((button) => {
    button.addEventListener("click", minimizeProjectPanel);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (activeProjectPanel) minimizeProjectPanel();
    const activeCareerPanel = document.querySelector(".career-record-panel:not([hidden])");
    if (activeCareerPanel) closeCareerPanel(activeCareerPanel);
  });

  submarineLink?.addEventListener("click", () => {
    playSound("bubble");
    const isOpen = submarineLink.getAttribute("aria-pressed") !== "true";
    submarineLink.setAttribute("aria-pressed", String(isOpen));
    submarineLink.setAttribute("aria-expanded", String(isOpen));
    submarineLink.setAttribute("aria-label", `Turn submarine link ${isOpen ? "off" : "on"}`);
    submarineLinkState.textContent = isOpen ? "ON" : "OFF";
    submarineDetails.hidden = !isOpen;
    submarineLink.closest(".depth-hud")?.classList.toggle("is-link-open", isOpen);
  });

  if (lockForm) {
    lockForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const codeInput = document.getElementById("lock-code");
      if (lockUnlocked) return;
      if (codeInput.value.trim() === "26" || codeInput.value.trim() === "1101") {
        playSound("lock");
        breachLock("Correct code. The shackle releases and the chain parts.");
        return;
      }

      playSound("error");
      strikeLock();
      codeInput.value = "";
      codeInput.focus({ preventScroll: true });
    });
  }
  lockStrikeButton?.addEventListener("click", strikeLock);
  document.getElementById("lock-code")?.addEventListener("keydown", (event) => {
    if (/^\d$/.test(event.key)) playSound("keypad");
  });

  document.addEventListener("ocean:depth", (event) => {
    const depth = event.detail?.depth;
    if (!Number.isFinite(depth)) return;
    const previousDepth = lastDepth;
    const descending = depth > previousDepth;
    syncBarrierPosition();
    const openingChest = document.querySelector('[data-project-depth][data-project-unlock-started="true"]:not([data-project-unlocked="true"])');
    if (descending && !releaseDepthScroll && !openingChest) {
      const nextChest = [...document.querySelectorAll("[data-project-depth]")]
        .find((button) => previousDepth < Number(button.dataset.projectDepth) &&
          depth >= Number(button.dataset.projectDepth) &&
          button.dataset.projectUnlocked !== "true" && button.dataset.hasTriggered !== "true");
      if (nextChest) unlockProjectChest(nextChest);
    }
    if (descending && !releaseDepthScroll) {
      const nextCareerRecord = [...document.querySelectorAll("[data-unlock-depth]")]
        .find((button) => previousDepth < Number(button.dataset.unlockDepth) &&
          depth >= Number(button.dataset.unlockDepth) &&
          button.dataset.hasTriggered !== "true");
      if (nextCareerRecord) unlockCareerRecord(nextCareerRecord);
    }
    lastDepth = depth;
  });

  document.addEventListener("click", (event) => {
    const treasure = event.target.closest("[data-treasure]");
    if (treasure) {
      if (treasure.matches("[data-project-depth]")) return;
      if (treasure === lockChest && !lockUnlocked) {
        showToast("The lockbox is sealed. Enter code 26 or 1101, or strike twice.");
      } else if (treasure.dataset.unlockDepth && treasure.dataset.unlockStarted !== "true") {
        unlockCareerRecord(treasure);
      } else if (!treasure.classList.contains("is-open")) {
        playSound(treasure.classList.contains("clam-trigger") ? "clam" : "chest");
        treasure.classList.add("is-open");
        treasure.setAttribute("aria-expanded", "true");
        burst(treasure);
        if (treasure.classList.contains("clam-trigger")) {
          treasure.querySelector("span:not(.burst-particles)")?.replaceChildren(document.createTextNode("Pearl revealed"));
          showToast("A pearl from the shelf.");
        }
      }
    }
    if (event.target.closest("[data-career-close]")) {
      const panel = event.target.closest(".career-record-panel");
      if (panel) closeCareerPanel(panel);
    }

    const link = event.target.closest("a[data-anchor-nav]");
    if (!link || !anchor || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === "_blank") return;
    const target = document.querySelector(link.hash);
    if (!target) return;
    event.preventDefault();
    playSound("anchor");
    const bounds = link.getBoundingClientRect();
    anchor.style.left = `${bounds.left + bounds.width / 2}px`;
    anchor.classList.remove("is-dropping");
    void anchor.offsetWidth;
    anchor.classList.add("is-dropping");
    window.clearTimeout(navigationTimer);
    navigationTimer = window.setTimeout(() => {
      target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      if (window.location.hash !== link.hash) window.history.replaceState(null, "", link.hash);
    }, reducedMotion ? 25 : 625);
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

  function activateSonar(event) {
    if (!spotlight) return;
    const source = event.detail?.source;
    if (source) {
      const bounds = source.getBoundingClientRect();
      spotlight.style.setProperty("--spot-x", `${bounds.left + bounds.width / 2}px`);
      spotlight.style.setProperty("--spot-y", `${bounds.top + bounds.height / 2}px`);
    }
    spotlight.classList.add("is-active");
    window.clearTimeout(sonarTimer);
    if (!reducedMotion) {
      for (let index = 0; index < 3; index += 1) {
        const ripple = document.createElement("span");
        ripple.className = "sonar-ripple";
        ripple.style.setProperty("--spot-x", spotlight.style.getPropertyValue("--spot-x") || "50%");
        ripple.style.setProperty("--spot-y", spotlight.style.getPropertyValue("--spot-y") || "50%");
        document.body.append(ripple);
        ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
      }
    }
    sonarTimer = window.setTimeout(() => spotlight.classList.remove("is-active"), 8500);
  }

  document.addEventListener("ocean:fish-clicked", (event) => {
    const animal = event.detail?.animal;
    if (!animal) return;
    playSound("coin", { rank: animal.rarity });
    if (animal.isShark) playSound("shark");
  });
  document.addEventListener("ocean:fish-revealed", (event) => {
    const animal = event.detail?.animal;
    if (!animal?.isShark) return;
    playSound("coin", { rank: animal.rarity });
    playSound("shark");
  });
  document.addEventListener("ocean:fish-discovered", (event) => {
    const { animal, button } = event.detail || {};
    emitRarityBurst(animal, button);
  });
  document.addEventListener("ocean:shoreline-splash", emitShorelineSplash);
  document.addEventListener("ocean:sonar", (event) => {
    playSound("sonar");
    activateSonar(event);
  });
  document.addEventListener("click", (event) => {
    if (event.target.closest(".mini-sub-trigger")) playSound("toggle");
  });

  let lastHoverControl = null;
  document.addEventListener("pointerover", (event) => {
    const control = event.target.closest("button, a");
    if (!control || control.contains(event.relatedTarget) || control === lastHoverControl || control.disabled) return;
    lastHoverControl = control;
    playSound("ui-hover");
  });
  document.addEventListener("pointerout", (event) => {
    const control = event.target.closest("button, a");
    if (control && control === lastHoverControl && !control.contains(event.relatedTarget)) lastHoverControl = null;
  });
  document.addEventListener("click", (event) => {
    if (event.target.closest("button, a")) playSound("ui-click");
  });

  document.addEventListener("pointermove", updateSpotlight, { passive: true });
})();
