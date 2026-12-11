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
  const chestGlare = document.querySelector(".chest-glare-burst");
  const submarineLink = document.getElementById("submarine-link-toggle");
  const submarineDetails = document.getElementById("submarine-link-details");
  const submarineLinkState = document.getElementById("submarine-link-state");
  const gateState = { mode: "AND", a: false, b: false };
  let strikes = 0;
  let lockUnlocked = false;
  let toastTimer = 0;
  let sonarTimer = 0;
  let navigationTimer = 0;
  let activeProjectPanel = null;
  let activeProjectChest = null;
  let releaseChestScroll = null;
  const soundEngine = window.OceanSoundEngine;

  function playSound(name, options) {
    soundEngine?.play(name, options);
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

  function lockPageForChest() {
    const scrollY = window.scrollY;
    const body = document.body;
    const root = document.documentElement;
    const previous = {
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyWidth: body.style.width,
      bodyOverflow: body.style.overflow,
      rootOverflow: root.style.overflow
    };
    body.classList.add("is-chest-opening");
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    body.style.overflow = "hidden";
    root.style.overflow = "hidden";
    return () => {
      body.classList.remove("is-chest-opening", "is-chest-shaking");
      body.style.position = previous.bodyPosition;
      body.style.top = previous.bodyTop;
      body.style.width = previous.bodyWidth;
      body.style.overflow = previous.bodyOverflow;
      root.style.overflow = previous.rootOverflow;
      window.scrollTo(0, scrollY);
    };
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
    panel.querySelectorAll("iframe[data-video-src]").forEach((frame) => {
      if (frame.dataset.videoLoaded === "true") return;
      frame.src = frame.dataset.videoSrc;
      frame.dataset.videoLoaded = "true";
    });
    chest.setAttribute("aria-expanded", "true");
    panel.querySelector("[data-panel-minimize]")?.focus();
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
    activeProjectChest?.focus();
    activeProjectPanel = null;
    activeProjectChest = null;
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
      showProjectPanel(depth);
      return;
    }
    if (button.dataset.projectUnlockStarted === "true") return;
    button.dataset.projectUnlockStarted = "true";
    playSound("chest");
    releaseChestScroll = lockPageForChest();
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
        showProjectPanel(depth);
        releaseChestScroll?.();
        releaseChestScroll = null;
      }, reducedMotion ? 30 : 760);
    }, delay);
  }

  function openTreasure(button) {
    playSound("chest");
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
    playSound("lock");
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
        gateState.mode = button.dataset.simGate;
        if (gateState.mode === "NOT") gateState.b = false;
        updateGateSimulator();
      });
    });
    gateSimulator.querySelectorAll("[data-sim-input]").forEach((button) => {
      button.addEventListener("click", () => {
        if (button.disabled) return;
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
  document.querySelectorAll("[data-panel-minimize]").forEach((button) => {
    button.addEventListener("click", minimizeProjectPanel);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && activeProjectPanel) minimizeProjectPanel();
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
    const openingChest = document.querySelector('[data-project-depth][data-project-unlock-started="true"]:not([data-project-unlocked="true"])');
    if (!activeProjectPanel && !releaseChestScroll && !openingChest) {
      const nextChest = [...document.querySelectorAll("[data-project-depth]")]
        .find((button) => depth >= Number(button.dataset.projectDepth) && button.dataset.projectUnlocked !== "true");
      if (nextChest) unlockProjectChest(nextChest);
    }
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
    const control = event.target.closest(".mini-sub-trigger, [data-sim-gate], [data-sim-input], [data-panel-minimize]");
    if (control) playSound("bubble");
  });

  document.addEventListener("pointermove", updateSpotlight, { passive: true });
})();
