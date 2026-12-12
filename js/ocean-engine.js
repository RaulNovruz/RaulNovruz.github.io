(() => {
  "use strict";

  if (document.body.dataset.oceanExperience !== "shore-descent") return;
  const catalog = window.OceanFishCatalog;
  if (!catalog || catalog.species.length !== 50) {
    console.error("The ocean expedition requires the complete 50-species fish catalog.");
    return;
  }

  function showCollisionImpact(x, y) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const impact = document.createElement("span");
    impact.className = "collision-impact";
    impact.style.left = `${x}px`;
    impact.style.top = `${y}px`;
    impact.setAttribute("aria-hidden", "true");
    const flash = document.createElement("i");
    flash.className = "collision-flash";
    impact.append(flash);
    const starCount = 3 + Math.floor(Math.random() * 3);
    for (let index = 0; index < starCount; index += 1) {
      const star = document.createElement("i");
      star.className = "collision-star";
      star.textContent = "✦";
      const angle = (Math.PI * 2 * index) / starCount + Math.random() * 0.3;
      const distance = 24 + Math.random() * 28;
      star.style.setProperty("--star-x", `${Math.cos(angle) * distance}px`);
      star.style.setProperty("--star-y", `${Math.sin(angle) * distance}px`);
      impact.append(star);
    }
    document.body.append(impact);
    window.setTimeout(() => impact.remove(), 850);
  }

  function intersects(left, right) {
    return left.left < right.right && left.right > right.left &&
      left.top < right.bottom && left.bottom > right.top;
  }

  function findClearPosition(motion, fieldBounds, target, obstacles, minX, maxX, maxY) {
    const gap = 12;
    const candidates = [
      { side: "left", x: target.left - fieldBounds.left - motion.width - gap, y: motion.y },
      { side: "right", x: target.right - fieldBounds.left + gap, y: motion.y },
      { side: "top", x: motion.x, y: target.top - fieldBounds.top - motion.height - gap },
      { side: "bottom", x: motion.x, y: target.bottom - fieldBounds.top + gap }
    ].map((candidate) => ({
      ...candidate,
      x: Math.max(minX, Math.min(maxX, candidate.x)),
      y: Math.max(0, Math.min(maxY, candidate.y))
    }));

    return candidates
      .filter((candidate) => {
        const bounds = {
          left: fieldBounds.left + candidate.x,
          right: fieldBounds.left + candidate.x + motion.width,
          top: fieldBounds.top + candidate.y,
          bottom: fieldBounds.top + candidate.y + motion.height
        };
        return !obstacles.some((obstacle) => intersects(bounds, obstacle));
      })
      .sort((left, right) =>
        Math.hypot(left.x - motion.x, left.y - motion.y) -
        Math.hypot(right.x - motion.x, right.y - motion.y))[0] || null;
  }

  function animateCreatures(timestamp) {
    const delta = Math.min(0.05, lastAnimationTime ? (timestamp - lastAnimationTime) / 1000 : 0);
    lastAnimationTime = timestamp;
    const trenchWidth = Number(document.body.dataset.trenchZone) || 0;
    const wallInset = window.innerWidth * trenchWidth / 100;
    const obstacles = [...document.querySelectorAll(
      ".site-header, .header-utilities, .sound-volume-panel:not([hidden]), .depth-hud, #chain-barrier.is-active, " +
      ".project-panel:not([hidden]), .career-record-panel:not([hidden]), #marine-fact-card:not([hidden])"
    )].map((element) => element.getBoundingClientRect())
      .filter((bounds) => bounds.bottom > 0 && bounds.top < window.innerHeight);
    if (document.body.classList.contains("is-depth-locked")) {
      const keypad = document.getElementById("lock-form")?.getBoundingClientRect();
      if (keypad && keypad.bottom > 0 && keypad.top < window.innerHeight) obstacles.push(keypad);
    }

    creatureMotions.forEach((motion, button) => {
      if (!button.isConnected) {
        creatureMotions.delete(button);
        return;
      }
      if (button.hidden || !delta) return;
      const field = button.parentElement;
      const fieldBounds = field.getBoundingClientRect();
      if (!fieldBounds.width || !fieldBounds.height ||
          fieldBounds.bottom < 0 || fieldBounds.top > window.innerHeight) return;
      motion.width = button.offsetWidth || motion.width;
      motion.height = button.offsetHeight || motion.height;
      const minX = Math.max(0, wallInset - fieldBounds.left);
      const maxX = Math.max(minX, Math.min(fieldBounds.width - motion.width,
        window.innerWidth - wallInset - fieldBounds.left - motion.width));
      const maxY = Math.max(0, fieldBounds.height - motion.height);
      motion.x += motion.vx * delta;
      motion.y += motion.vy * delta;
      if (motion.x < minX || motion.x > maxX) {
        motion.x = Math.max(minX, Math.min(maxX, motion.x));
        motion.vx *= -1;
      }
      if (motion.y < 0 || motion.y > maxY) {
        motion.y = Math.max(0, Math.min(maxY, motion.y));
        motion.vy *= -1;
      }
      button.style.left = `${motion.x}px`;
      button.style.top = `${motion.y}px`;
      button.style.setProperty("--swim-direction", motion.vx > 0 ? "1" : "-1");

      const bounds = button.getBoundingClientRect();
      const obstacle = obstacles.find((rect) => intersects(bounds, rect));
      if (!obstacle) {
        if (motion.isOccluded) {
          motion.isOccluded = false;
          button.style.visibility = "";
        }
        return;
      }

      const clearPosition = findClearPosition(motion, fieldBounds, obstacle, obstacles, minX, maxX, maxY);
      if (!clearPosition) {
        motion.isOccluded = true;
        button.style.visibility = "hidden";
        return;
      }

      const shouldPlayImpact = timestamp >= motion.nextBump;
      motion.x = clearPosition.x;
      motion.y = clearPosition.y;
      if (clearPosition.side === "left") motion.vx = -Math.abs(motion.vx);
      else if (clearPosition.side === "right") motion.vx = Math.abs(motion.vx);
      else {
        motion.vx *= -1;
        motion.vy = clearPosition.side === "top"
          ? -Math.max(8, Math.abs(motion.vy))
          : Math.max(8, Math.abs(motion.vy));
      }
      button.style.left = `${motion.x}px`;
      button.style.top = `${motion.y}px`;
      button.style.setProperty("--swim-direction", motion.vx > 0 ? "1" : "-1");
      button.style.visibility = "";
      motion.isOccluded = false;

      if (shouldPlayImpact) {
        motion.nextBump = timestamp + 450;
        button.classList.remove("is-recoiling");
        void button.offsetWidth;
        button.classList.add("is-recoiling");
        window.setTimeout(() => button.classList.remove("is-recoiling"), 360);
        const impactX = clearPosition.side === "left" ? obstacle.left
          : clearPosition.side === "right" ? obstacle.right
            : fieldBounds.left + motion.x + motion.width / 2;
        const impactY = clearPosition.side === "top" ? obstacle.top
          : clearPosition.side === "bottom" ? obstacle.bottom
            : fieldBounds.top + motion.y + motion.height / 2;
        showCollisionImpact(impactX, impactY);
        if (timestamp - lastBonkTime > 360) {
          window.OceanSoundEngine?.play("bonk");
          lastBonkTime = timestamp;
        }
      }
    });
    window.requestAnimationFrame(animateCreatures);
  }

  const { species, regions, byId } = catalog;
  const depthStops = [
    [0, [10, 129, 125]], [100, [17, 121, 133]], [200, [22, 111, 130]],
    [400, [29, 94, 122]], [600, [34, 76, 112]], [800, [35, 62, 99]],
    [1000, [31, 51, 91]], [2000, [16, 29, 57]], [2500, [12, 23, 46]],
    [3000, [9, 18, 38]], [3500, [7, 15, 31]],
    [4200, [3, 8, 17]], [5000, [1, 3, 8]]
  ];
  const pageSections = [...document.querySelectorAll("main .depth-section[data-depth], main .shoreline-runway[data-depth]")].sort(
    (a, b) => Number(a.dataset.depth) - Number(b.dataset.depth)
  );
  const runway = document.querySelector(".shoreline-runway");
  const stage = document.querySelector(".beach-stage");
  const depthValue = document.getElementById("depth-value");
  const depthKmValue = document.getElementById("depth-km-value");
  const zoneValue = document.getElementById("zone-value");
  const lightValue = document.getElementById("light-value");
  const lightMeter = document.querySelector(".light-meter");
  const lightMeterFill = document.getElementById("light-meter-fill");
  const speciesValue = document.getElementById("species-value");
  const coinValue = document.getElementById("coin-value");
  const coinPurse = document.querySelector(".coin-purse");
  const sonarMessage = document.getElementById("sonar-message");
  const factCard = document.getElementById("marine-fact-card");
  const fishById = new Map(species.map((animal) => [animal.id, animal]));
  const speciesStorageKey = "shore-descent-species";
  const coinStorageKey = "shore-descent-coins";
  const crabStorageKey = "shore-descent-shore-crab";
  const economyVersionKey = "shore-descent-economy-version";
  const legacySpeciesIds = {
    turtle: "green-sea-turtle",
    seahorse: "golden-seahorse",
    manta: "reef-manta-ray",
    anglerfish: "phantom-angler",
    "moon-jelly": "moon-jellyfish",
    barreleye: "barreleye-fish"
  };
  let discoveries = new Set();
  let coins = 0;
  let currentDepth = 0;
  let previousDepth = null;
  let scrollFrame = 0;
  let sonarTimer = 0;
  let factCardFadeTimer = 0;
  let factCardDismissTimer = 0;
  let lastCreature = null;
  let shoreCrabLogged = false;
  const creatureMotions = new Map();
  let lastAnimationTime = 0;
  let lastBonkTime = 0;

  try {
    const saved = JSON.parse(window.localStorage.getItem(speciesStorageKey) || "[]");
    if (Array.isArray(saved)) {
      saved.forEach((id) => {
        const mappedId = legacySpeciesIds[id] || id;
        if (fishById.has(mappedId)) discoveries.add(mappedId);
      });
      shoreCrabLogged = saved.includes("shore-crab");
    }
    const savedCoins = Number(window.localStorage.getItem(coinStorageKey) || 0);
    if (Number.isSafeInteger(savedCoins) && savedCoins >= 0) coins = savedCoins;
    shoreCrabLogged = shoreCrabLogged || window.localStorage.getItem(crabStorageKey) === "true";
    if (window.localStorage.getItem(economyVersionKey) !== "ranked-v1") {
      if (Array.isArray(saved)) {
        new Set(saved).forEach((id) => {
          const mappedId = legacySpeciesIds[id] || id;
          const animal = fishById.get(mappedId);
          if (animal) coins += Math.max(0, animal.reward - 10);
        });
      }
      window.localStorage.setItem(economyVersionKey, "ranked-v1");
      window.localStorage.setItem(coinStorageKey, String(coins));
      window.localStorage.setItem(speciesStorageKey, JSON.stringify([...discoveries]));
      if (shoreCrabLogged) window.localStorage.setItem(crabStorageKey, "true");
    }
  } catch (error) {
    console.warn("Could not load saved ocean expedition progress.", error);
  }

  if (coinValue) coinValue.textContent = coins.toLocaleString();
  if (speciesValue) speciesValue.textContent = `${discoveries.size} / ${species.length}`;

  function interpolateColor(depth) {
    let start = depthStops[0];
    let end = depthStops[depthStops.length - 1];
    for (let index = 0; index < depthStops.length - 1; index += 1) {
      if (depth <= depthStops[index + 1][0]) {
        start = depthStops[index];
        end = depthStops[index + 1];
        break;
      }
    }
    const fraction = end[0] === start[0] ? 0 : (depth - start[0]) / (end[0] - start[0]);
    const rgb = start[1].map((channel, index) => Math.round(channel + (end[1][index] - channel) * fraction));
    return `rgb(${rgb.join(", ")})`;
  }

  function getDepth() {
    if (!pageSections.length) return 0;
    const scrollPosition = window.scrollY;
    let before = pageSections[0];
    let after = pageSections[pageSections.length - 1];
    for (let index = 0; index < pageSections.length - 1; index += 1) {
      const nextTop = pageSections[index + 1].getBoundingClientRect().top + scrollPosition;
      if (scrollPosition < nextTop) {
        before = pageSections[index];
        after = pageSections[index + 1];
        break;
      }
      before = pageSections[index + 1];
      after = before;
    }
    const start = before.getBoundingClientRect().top + scrollPosition;
    const end = after.getBoundingClientRect().top + scrollPosition;
    const fraction = end === start ? 0 : Math.max(0, Math.min(1, (scrollPosition - start) / (end - start)));
    return Math.round(Number(before.dataset.depth) +
      (Number(after.dataset.depth) - Number(before.dataset.depth)) * fraction);
  }

  function updateShoreline() {
    if (!runway || !stage) return;
    const total = Math.max(1, runway.offsetHeight - window.innerHeight);
    const progress = Math.max(0, Math.min(1, -runway.getBoundingClientRect().top / total));
    stage.style.setProperty("--wash-height", `${12 + progress * 84}%`);
    stage.style.setProperty("--shore-remain", `${Math.max(0, 1 - progress * 1.5)}`);
    stage.style.setProperty("--shore-blur", `${Math.max(0, progress * 4)}px`);
    stage.style.setProperty("--castle-drift", `${progress * 24}px`);
    if (progress > .015) stage.dataset.eroding = "true";
  }

  function updateActiveShip() {
    const activeId = currentDepth < 200 ? "#shore"
      : currentDepth < 1000 ? "#projects"
        : currentDepth < 2000 ? "#lock"
          : currentDepth < 4200 ? "#career"
            : "#abyss-lab";
    document.querySelectorAll(".ship-link").forEach((link) => {
      const active = link.hash === activeId;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function updateHud() {
    currentDepth = getDepth();
    const activeRegion = getRegionForDepth(currentDepth);
    const light = currentDepth === 0 ? 100 : Math.max(0, 100 * Math.exp(-currentDepth / 400));
    const visibleLight = light < .5 ? 0 : Math.round(light);
    const zone = currentDepth < 200 ? "Epipelagic · Sunlight"
      : currentDepth < 1000 ? "Mesopelagic · Twilight"
        : currentDepth < 4000 ? "Bathypelagic · Midnight"
          : "Abyssopelagic · Abyss";
    document.documentElement.style.setProperty("--depth-color", interpolateColor(currentDepth));
    document.documentElement.style.setProperty("--sunbeam-opacity", `${Math.min(.62, light / 100 * .62)}`);
    const reefReveal = Math.min(1, Math.max(0, (currentDepth - 80) / 420));
    const reefFade = Math.min(1, Math.max(0, (1000 - currentDepth) / 160));
    document.documentElement.style.setProperty("--reef-flora-opacity", (reefReveal * reefFade * .7).toFixed(3));
    const trenchWidth = currentDepth < 1000 ? 0
      : currentDepth < 2000 ? 4
        : currentDepth < 3000 ? 7
          : currentDepth < 4000 ? 10 : 13;
    document.documentElement.style.setProperty("--trench-wall-width", `${trenchWidth}vw`);
    document.body.dataset.trenchZone = trenchWidth ? String(trenchWidth) : "open";
    document.body.dataset.volcanic = currentDepth >= 4700 ? "true" : "false";
    if (depthValue) depthValue.textContent = `${currentDepth.toLocaleString()} m`;
    if (depthKmValue) depthKmValue.textContent = `${(currentDepth / 1000).toFixed(1)} km`;
    if (zoneValue) zoneValue.textContent = zone;
    if (lightValue) lightValue.textContent = `${visibleLight}%`;
    if (lightMeter) lightMeter.setAttribute("aria-valuenow", String(visibleLight));
    if (lightMeterFill) lightMeterFill.style.width = `${light}%`;
    if (speciesValue) speciesValue.textContent = `${discoveries.size} / ${species.length}`;
    document.querySelectorAll(".creature-button[data-region]").forEach((creature) => {
      creature.hidden = Number(creature.dataset.region) !== activeRegion;
    });
    updateShoreline();
    updateActiveShip();
    document.dispatchEvent(new CustomEvent("ocean:depth", { detail: { depth: currentDepth } }));

    if (previousDepth !== null &&
        ((previousDepth < 100 && currentDepth >= 100) || (previousDepth > 100 && currentDepth <= 100))) {
      document.dispatchEvent(new CustomEvent("ocean:shoreline-splash", {
        detail: { direction: currentDepth > previousDepth ? "entering" : "exiting" }
      }));
    }
    previousDepth = currentDepth;
  }

  function getRegionForDepth(depth) {
    if (depth >= 120 && depth <= 360) return 1;
    if (depth >= 380 && depth <= 850) return 2;
    if (depth >= 1120 && depth <= 1920) return 3;
    if (depth >= 2000 && depth <= 3800) return 4;
    if (depth >= 4000 && depth <= 5000) return 5;
    return null;
  }

  function makeGenericFish(animal, variation) {
    const bodyShapes = [
      "M10 43Q24 17 61 24Q80 28 88 43Q75 59 43 60Q20 59 10 43Z",
      "M12 42Q28 20 62 25Q82 29 87 42Q73 56 41 58Q22 56 12 42Z",
      "M11 43Q25 23 60 22Q82 25 89 43Q76 62 43 59Q20 57 11 43Z",
      "M12 43Q30 19 63 26Q79 28 88 43Q77 57 47 61Q25 59 12 43Z"
    ];
    const body = bodyShapes[variation % bodyShapes.length];
    const stripeCount = 2 + (variation % 4);
    const stripes = Array.from({ length: stripeCount }, (_, index) => {
      const x = 33 + index * 10;
      return `<path d="M${x} 29q-7 14 0 27" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="${variation % 2 ? 3 : 2}"/>`;
    }).join("");
    const tail = variation % 2
      ? '<path d="m84 42 15-17v35Z" fill="currentColor" stroke="rgba(3,20,34,.5)" stroke-width="2"/>'
      : '<path d="m84 42 15-13v26Z" fill="currentColor" stroke="rgba(3,20,34,.5)" stroke-width="2"/>';
    const dorsal = variation % 3 === 0
      ? '<path d="m36 27 9-12 9 10m8 0 8-8 7 11" fill="currentColor" stroke="rgba(3,20,34,.5)" stroke-width="2"/>'
      : '<path d="m38 26 15-11 14 12" fill="currentColor" stroke="rgba(3,20,34,.5)" stroke-width="2"/>';
    return `<path d="${body}" fill="currentColor" stroke="rgba(3,20,34,.52)" stroke-width="2.5"/>${tail}${dorsal}${stripes}<path d="m48 52 9 13 8-14" fill="currentColor" opacity=".8"/><circle cx="74" cy="38" r="3" fill="#102535"/><circle cx="75" cy="37" r="1" fill="#fff"/>`;
  }

  function makeSvg(animal) {
    const index = species.indexOf(animal);
    const fish = makeGenericFish(animal, index);
    const shapes = {
      turtle: '<path d="M27 42c0-15 17-24 34-17 11 5 15 16 8 26-7 10-24 12-36 4-4-3-6-7-6-13Z" fill="currentColor" stroke="rgba(3,20,34,.55)" stroke-width="2"/><ellipse cx="51" cy="42" rx="18" ry="15" fill="none" stroke="rgba(255,255,255,.56)" stroke-width="2"/><path d="m31 31-13-13-8 3 6 16m28 17-8 14-8-1 1-13m27-27 7-13 8 2-2 14m-7 35 5 9-6 3-9-9M68 39q14-8 21 2l-8 9-14-2" fill="currentColor" stroke="rgba(3,20,34,.5)" stroke-width="2"/>',
      ray: '<path d="M50 38C34 20 12 14 4 20c8 11 13 24 27 32-5 9-8 16-7 24 11-5 20-12 26-22 7 10 16 17 27 22 1-8-2-15-7-24 14-8 19-21 27-32-8-6-29 0-47 18Z" fill="currentColor" stroke="rgba(3,20,34,.48)" stroke-width="2"/><path d="M43 40c-4 12-3 23 7 33 11-10 11-21 7-33" fill="none" stroke="rgba(255,255,255,.56)" stroke-width="3"/>',
      jelly: '<path d="M16 43c0-23 14-35 34-35s34 12 34 35c-19 13-49 13-68 0Z" fill="currentColor" fill-opacity=".72" stroke="rgba(234,255,255,.9)" stroke-width="2"/><path d="M26 44q8-11 24-9t24 9M24 49c-4 12 3 17 0 28m13-27c-2 10 3 16 0 28m15-28v28m13-29c2 11-2 19 2 28m10-30c5 11 1 19 6 27" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="33" r="5" fill="rgba(255,255,255,.6)"/>',
      seahorse: '<path d="M58 14c-11-8-25 1-22 14 2 7 11 10 17 5 7-5 15 1 12 9-3 8-15 8-18 18-3 9 6 16 16 12 8-4 9-13 2-18 14 0 19-11 14-22-4-9-13-11-21-7 5-5 5-13 0-18Z" fill="currentColor" stroke="rgba(3,20,34,.52)" stroke-width="2.5"/><path d="m64 66 8 7m-22-1-5 8m16-58 13-4m-13-2 8-9" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="54" cy="22" r="2.5" fill="#102535"/>',
      squid: '<path d="M50 8c18 0 27 15 24 34-2 14-12 19-24 19S28 56 26 42C23 23 32 8 50 8Z" fill="currentColor" stroke="rgba(255,255,255,.45)" stroke-width="2"/><path d="M29 48c-7 12-16 20-10 30m17-15c-5 12-2 18-8 25m18-24c1 13-5 19 1 27m16-40c9 12 12 21 6 31m-11-30c5 12 3 20 11 29" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="42" cy="35" r="4" fill="#eafcff"/><circle cx="58" cy="35" r="4" fill="#eafcff"/>',
      octopus: '<path d="M27 44c0-17 10-27 23-27s23 10 23 27c-13 8-33 8-46 0Z" fill="currentColor" stroke="rgba(255,255,255,.5)" stroke-width="2"/><path d="M31 49c-10 8-1 18-10 27m20-26c-7 10 1 18-4 28m13-28c0 11-5 18 0 29m13-30c7 9 1 17 8 27m-1-26c12 5 8 15 17 20" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="43" cy="38" r="2" fill="#102535"/><circle cx="57" cy="38" r="2" fill="#102535"/>',
      nautilus: '<path d="M61 15c-23-8-43 8-42 29 1 20 22 31 42 21 15-7 20-24 10-37-8-11-25-11-32-1-6 8-2 19 7 21 7 2 13-3 12-9" fill="none" stroke="currentColor" stroke-width="12"/><path d="M61 15c-23-8-43 8-42 29 1 20 22 31 42 21 15-7 20-24 10-37-8-11-25-11-32-1-6 8-2 19 7 21 7 2 13-3 12-9" fill="none" stroke="rgba(255,255,255,.58)" stroke-width="2"/><path d="m70 47 24-9-9 12 10 5-19 1m-20 1 14 9" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
      crustacean: '<ellipse cx="50" cy="43" rx="27" ry="20" fill="currentColor" stroke="rgba(3,20,34,.55)" stroke-width="2.5"/><path d="M26 48 13 61m24 1-5 11m20-10v12m17-15 8 10m-1-24 14 9M28 34 15 22m48 12 16-11M39 25l-4-12m27 13 6-13" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M14 24q-8-8-12-2m82 0q8-8 12-2" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="41" cy="36" r="3" fill="#102535"/><circle cx="59" cy="36" r="3" fill="#102535"/>',
      eel: '<path d="M9 49c10-20 22-25 34-17 10 7 18 10 27 0 8-10 17-8 22 2-12 4-16 15-26 19-15 7-25-4-35-9-8-4-14-3-22 5Z" fill="currentColor" stroke="rgba(3,20,34,.52)" stroke-width="2.5"/><path d="M18 45q5-10 12-14m5 7q5-7 11-8m3 13q6 5 11 6m5-13q6 0 10-5" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/><circle cx="20" cy="43" r="2.5" fill="#102535"/>',
      cucumber: '<path d="M13 46c1-13 11-21 35-21s38 8 39 21c-1 13-14 20-39 20S14 59 13 46Z" fill="currentColor" stroke="rgba(3,20,34,.55)" stroke-width="2.5"/><path d="m21 33-4-8m13 5-2-9m14 7 1-10m14 11 4-9m10 13 8-7m-54 31-4 9m15-7-1 9m15-9 2 9m14-11 7 8" stroke="rgba(255,255,255,.65)" stroke-width="3" stroke-linecap="round"/>',
      worm: '<path d="M9 53q8-25 17-8t17-1 17 3 17-10 15 7" fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round"/><path d="M12 50q8-16 15-4m3 5q8-16 15-5m3 5q8-15 15-4m4 5q8-15 15-5" fill="none" stroke="rgba(255,255,255,.58)" stroke-width="2"/>',
      seapig: '<path d="M21 45c0-16 13-26 31-26s30 10 30 26-12 24-30 24-31-8-31-24Z" fill="currentColor" stroke="rgba(3,20,34,.52)" stroke-width="2"/><path d="m28 60-7 13m17-7-3 12m16-10v12m15-13 7 11m8-20 10 8m-52-33-4-10m15 8 1-12m15 13 6-10" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="70" cy="37" r="2.5" fill="#102535"/>'
    };

    let drawing = shapes[animal.visual];
    if (!drawing && animal.visual === "sunfish") {
      drawing = '<path d="M37 18q22-12 38 6l12 19-13 21q-17 13-38 0L23 43Z" fill="currentColor" stroke="rgba(3,20,34,.5)" stroke-width="3"/><path d="M54 19 50 7l19 11M55 64l-7 12 20-10M83 31l15 11-15 11" fill="currentColor" stroke="rgba(3,20,34,.5)" stroke-width="2"/><circle cx="70" cy="36" r="3" fill="#102535"/>'
        + '<path d="M34 28q-8 15 0 30" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3"/>';
    } else if (!drawing && animal.visual === "lionfish") {
      drawing = `${fish}<path d="M30 30 17 10m25 15L38 4m20 20 2-19m12 22 17-17M39 59l-12 18m29-17-2 20m20-23 13 16" fill="none" stroke="rgba(255,244,218,.9)" stroke-width="4" stroke-linecap="round"/>`;
    } else if (!drawing && animal.visual === "barreleye") {
      drawing = `${fish}<path d="M38 31c0-17 7-24 15-24s15 7 15 24" fill="rgba(178,255,236,.36)" stroke="#d7fff1" stroke-width="2.5"/><ellipse cx="46" cy="23" rx="3" ry="6" fill="#d5ff9f"/><ellipse cx="59" cy="23" rx="3" ry="6" fill="#d5ff9f"/>`;
    } else if (!drawing && ["glass-squid", "vampire-squid"].includes(animal.visual)) {
      drawing = `${shapes.squid}<path d="M30 31q20-18 40 0" fill="none" stroke="rgba(226,255,250,.8)" stroke-width="2"/><circle cx="50" cy="30" r="3" fill="#b9fff0"/>`;
    } else if (!drawing && animal.visual === "dumbo-octopus") {
      drawing = `${shapes.octopus}<path d="M34 23q-15-22-20 1 4 11 17 11m35-12q15-22 20 1-4 11-17 11" fill="currentColor" stroke="rgba(255,255,255,.6)" stroke-width="2"/>`;
    } else if (!drawing && ["moray", "cusk-eel"].includes(animal.visual)) {
      drawing = `${shapes.eel}<path d="M18 45q9-9 13-14m5 10q8-10 14-10m4 15q8 6 14 4" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2"/>`;
    } else if (!drawing && animal.visual === "hatchetfish") {
      drawing = '<path d="M18 45 39 22q20-12 42 3l6 19-20 25q-23 2-49-24Z" fill="currentColor" stroke="rgba(255,255,255,.55)" stroke-width="2.5"/><path d="m31 35 47 17m-36-28 25 43M26 50l53-5" stroke="rgba(239,255,255,.58)" stroke-width="2"/><circle cx="73" cy="39" r="3" fill="#102535"/>';
    } else if (!drawing && animal.visual === "sturgeon") {
      drawing = `${fish}<path d="M30 31v24m12-29v32m13-33v33m13-30v29" stroke="rgba(255,255,255,.58)" stroke-width="2.5"/><path d="m19 47-8 7 11 1m1-8-7 9" fill="none" stroke="currentColor" stroke-width="2"/>`;
    } else if (!drawing && animal.visual === "coelacanth") {
      drawing = `${fish}<path d="m35 28-13-14 3 22m24-12-8-17 15 15m-4 34-13 15 3-20m25-10 14 14-8-19" fill="currentColor" stroke="rgba(3,20,34,.5)" stroke-width="2"/>`;
    } else if (!drawing && animal.visual === "parrotfish") {
      drawing = `${fish}<path d="M78 36q8 2 9 8-7 6-14 2" fill="none" stroke="#f6e5bb" stroke-width="4" stroke-linecap="round"/>`;
    } else if (!drawing && animal.visual === "fangtooth") {
      drawing = `${fish}<path d="m65 47 5 10 5-11m-20 8 4 10 5-10" fill="#fff2dc" stroke="#342940" stroke-width="1.5"/><circle cx="74" cy="36" r="5" fill="#eaff9b" class="creature-glow"/>`;
    } else if (!drawing && ["dragonfish", "magma-dragonfish"].includes(animal.visual)) {
      drawing = `${fish}<path d="M53 25q2-15 16-18l8 3" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="77" cy="10" r="4" fill="#eaff9b" class="creature-glow"/><path d="m72 48 11 8 8-11" fill="none" stroke="currentColor" stroke-width="3"/>`;
    } else if (!drawing && animal.visual === "sea-angel") {
      drawing = '<path d="M50 24Q35 5 17 15q14 9 17 23-19-6-25 8 18 2 29 9-13 8-5 19 12-10 26-9 14 1 26 9 8-11-5-19 11-7 29-9-6-14-25-8 3-14 17-23-18-10-33 9Z" fill="currentColor" stroke="rgba(255,255,255,.7)" stroke-width="2"/><circle cx="44" cy="38" r="2" fill="#fff7df"/><circle cx="56" cy="38" r="2" fill="#fff7df"/>';
    } else if (!drawing && animal.visual === "hammerhead") {
      drawing = `${fish}<path d="m57 29 9-8h23l6 7-4 8H67Z" fill="currentColor" stroke="rgba(3,20,34,.5)" stroke-width="2"/>`;
    } else if (!drawing && ["whitetip", "whale-shark", "goblin-shark", "frilled-shark", "megamouth"].includes(animal.visual)) {
      const jaw = animal.visual === "megamouth" ? '<path d="M73 40q13-9 23 1-12 13-23 4Z" fill="#f3d9d4"/>' : "";
      const snout = animal.visual === "goblin-shark" ? '<path d="m77 36 22 6-22 5Z" fill="currentColor"/>' : "";
      const spots = animal.visual === "whale-shark" ? '<g fill="#e9f4e3"><circle cx="35" cy="35" r="2"/><circle cx="47" cy="47" r="2"/><circle cx="58" cy="34" r="2"/><circle cx="66" cy="49" r="2"/></g>' : "";
      drawing = `${fish}${jaw}${snout}${spots}<path d="m31 28-8-13m37 10 9-14m-29 42 8 12m27-14 10 11" fill="none" stroke="currentColor" stroke-width="4"/>`;
    } else if (!drawing && animal.visual === "angler") {
      drawing = `${fish}<path d="M52 26q0-15 12-19l7-1" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="72" cy="5" r="5" fill="#fff2a1" class="creature-glow"/>`;
    } else if (!drawing && animal.visual === "tripod-fish") {
      drawing = `${fish}<path d="m35 57-9 22m26-17v18m18-22 11 21" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`;
    } else if (!drawing && animal.visual === "flying-fish") {
      drawing = `${fish}<path d="m39 31-20-20 29 13m8 8 23-20-13 28" fill="currentColor" stroke="rgba(3,20,34,.5)" stroke-width="2"/>`;
    } else if (!drawing && animal.visual === "sailfish") {
      drawing = `${fish}<path d="M44 24q14-25 35-17l-15 25" fill="currentColor" stroke="rgba(3,20,34,.5)" stroke-width="2"/><path d="m83 38 16 4-16 4" fill="currentColor"/>`;
    } else if (!drawing && animal.visual === "oarfish") {
      drawing = `<path d="M8 45q13-19 26 0t26 0 26 0" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round"/><path d="M17 37v-9m13 12v-9m14 10v-9m15 9v-9m14 9v-9" stroke="#fff1d2" stroke-width="3"/><circle cx="14" cy="41" r="2.5" fill="#102535"/>`;
    } else if (!drawing && animal.visual === "gulper-eel") {
      drawing = `${shapes.eel}<path d="M75 41q15-18 23-3-10 23-25 12Z" fill="currentColor" stroke="rgba(3,20,34,.52)" stroke-width="2"/>`;
    } else if (!drawing && animal.visual === "nautilus") {
      drawing = shapes.nautilus;
    } else if (!drawing && animal.visual === "isopod") {
      drawing = `${shapes.crustacean}<path d="M33 28v29m11-34v39m12-39v39m12-34v29" stroke="rgba(255,255,255,.55)" stroke-width="2"/>`;
    } else if (!drawing && animal.visual === "amphipod") {
      drawing = `${shapes.crustacean}<path d="M27 37q-11-17 2-21m42 20q13-17 1-22" fill="none" stroke="currentColor" stroke-width="3"/>`;
    } else if (!drawing && animal.visual === "sea-pig") {
      drawing = shapes.seapig;
    } else if (!drawing && animal.visual === "comb-jelly") {
      drawing = `${shapes.jelly}<path d="M23 27v27m9-31v36m9-39v40m18-40v40m9-37v36m9-32v27" stroke="#d7ffff" stroke-width="2" opacity=".7"/>`;
    } else if (!drawing) {
      drawing = fish;
    }

    const rank = animal.rarity === "Raullion" ? "Raullion" : animal.rarity;
    return `<svg viewBox="0 0 100 84" role="presentation" focusable="false" aria-hidden="true" data-rarity="${rank}">${drawing}</svg>`;
  }

  function renderCreature(animal, field, isSonar) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "creature-button";
    button.dataset.species = animal.id;
    button.dataset.rarity = animal.rarity;
    button.dataset.visual = animal.visual;
    button.dataset.region = String(animal.region);
    button.hidden = animal.region !== getRegionForDepth(currentDepth);
    if (animal.isShark) button.dataset.shark = "true";
    button.setAttribute("aria-label", `Discover ${animal.name}, ${animal.rarity} rank. ${animal.fact}`);
    button.setAttribute("aria-pressed", discoveries.has(animal.id) ? "true" : "false");
    const left = 5 + Math.random() * 88;
    const top = 7 + Math.random() * 82;
    const direction = Math.random() < 0.5 ? -1 : 1;
    button.style.left = `${left}%`;
    button.style.top = `${top}%`;
    button.classList.add("is-physics-controlled");
    button.style.setProperty("--creature-color", animal.color);
    button.style.setProperty("--rank-color", animal.rarityColor === "rainbow" ? "#ffd965" : animal.rarityColor);
    button.style.setProperty("--swim-direction", String(direction));
    button.style.setProperty("--swim-direction", String(direction));
    button.title = `${animal.name} · ${animal.rarity} · ${animal.reward.toLocaleString()} coins`;
    if (discoveries.has(animal.id)) button.classList.add("is-logged");
    if (isSonar) {
      button.classList.add("swim-sonar");
      button.dataset.sonarCollectible = "true";
    }
    button.innerHTML = makeSvg(animal);
    field.append(button);
    const fieldBounds = field.getBoundingClientRect();
    const creatureBounds = button.getBoundingClientRect();
    const x = Math.max(0, (left / 100) * fieldBounds.width - creatureBounds.width / 2);
    const y = Math.max(0, (top / 100) * fieldBounds.height - creatureBounds.height / 2);
    button.style.left = `${x}px`;
    button.style.top = `${y}px`;
    button.style.animation = "none";
    creatureMotions.set(button, {
      x,
      y,
      vx: direction * (18 + Math.random() * 24),
      vy: (Math.random() - 0.5) * 12,
      width: creatureBounds.width || 80,
      height: creatureBounds.height || 70,
      nextBump: 0
    });
    return button;
  }

  function populateBaselineCreatures() {
    const fieldCounts = new Map();
    document.querySelectorAll(".creature-bay[data-ocean-region]").forEach((field) => {
      const region = Number(field.dataset.oceanRegion);
      const regionSpecies = species.filter((animal) => animal.region === region);
      const fieldIndex = fieldCounts.get(region) || 0;
      fieldCounts.set(region, fieldIndex + 1);
      const firstIndex = (fieldIndex * 3) % regionSpecies.length;
      for (let index = 0; index < 3; index += 1) {
        renderCreature(regionSpecies[(firstIndex + index) % regionSpecies.length], field, false);
      }
    });
  }

  function updateLoggedSpecies() {
    document.querySelectorAll("[data-species]").forEach((button) => {
      const logged = button.dataset.species === "shore-crab"
        ? shoreCrabLogged
        : discoveries.has(button.dataset.species);
      button.classList.toggle("is-logged", logged);
      button.setAttribute("aria-pressed", String(logged));
    });
    if (speciesValue) speciesValue.textContent = `${discoveries.size} / ${species.length}`;
  }

  function saveDiscoveries() {
    try {
      window.localStorage.setItem(speciesStorageKey, JSON.stringify([...discoveries]));
    } catch (error) {
      console.warn("Could not save ocean species discoveries in this browser.", error);
    }
    updateLoggedSpecies();
  }

  function updateWallet(animate) {
    if (coinValue) coinValue.textContent = coins.toLocaleString();
    if (animate && coinPurse) {
      coinPurse.classList.remove("is-counting");
      void coinPurse.offsetWidth;
      coinPurse.classList.add("is-counting");
      window.setTimeout(() => coinPurse.classList.remove("is-counting"), 650);
    }
    document.dispatchEvent(new CustomEvent("ocean:wallet-updated", { detail: { balance: coins } }));
  }

  window.OceanWallet = Object.freeze({
    getBalance() {
      return coins;
    },
    spend(amount) {
      if (!Number.isSafeInteger(amount) || amount <= 0 || coins < amount) return false;
      coins -= amount;
      updateWallet(true);
      try {
        window.localStorage.setItem(coinStorageKey, String(coins));
      } catch (error) {
        console.warn("Could not save ocean coins in this browser.", error);
      }
      return true;
    }
  });

  function awardCoins(button, reward, rarity) {
    if (!reward) return;
    coins += reward;
    updateWallet(true);
    const rewardTag = document.createElement("span");
    rewardTag.className = "coin-float";
    rewardTag.dataset.rarity = rarity;
    rewardTag.setAttribute("aria-hidden", "true");
    rewardTag.textContent = `+${reward.toLocaleString()} COINS`;
    button.append(rewardTag);
    rewardTag.addEventListener("animationend", () => rewardTag.remove(), { once: true });
    try {
      window.localStorage.setItem(coinStorageKey, String(coins));
    } catch (error) {
      console.warn("Could not save ocean coins in this browser.", error);
    }
  }

  function showSonarMessage(message) {
    if (!sonarMessage) return;
    sonarMessage.textContent = message;
    window.clearTimeout(sonarTimer);
    sonarTimer = window.setTimeout(() => { sonarMessage.textContent = ""; }, 6500);
  }

  function showFactCard(animal, button, reward) {
    if (!factCard) return;
    window.clearTimeout(factCardFadeTimer);
    window.clearTimeout(factCardDismissTimer);
    lastCreature = button;
    factCard.dataset.rarity = animal.rarity;
    factCard.style.setProperty("--rank-color", animal.rarityColor === "rainbow" ? "#ffd965" : animal.rarityColor);
    factCard.querySelector("#marine-fact-title").textContent = animal.name;
    const rank = factCard.querySelector("#marine-fact-rank");
    rank.textContent = animal.rarity;
    rank.dataset.rarity = animal.rarity;
    factCard.querySelector(".marine-fact-range").textContent =
      `Depth region · ${animal.regionName} · ${animal.depthRange}`;
    factCard.querySelector("#marine-fact-reward").textContent = reward
      ? `+${reward.toLocaleString()} coins added to your ocean wallet`
      : "Already logged · no duplicate coin reward";
    factCard.querySelector(".marine-fact-copy").textContent = animal.fact;
    factCard.classList.remove("is-dismissing");
    factCard.hidden = false;
    factCardFadeTimer = window.setTimeout(() => factCard.classList.add("is-dismissing"), 5000);
    factCardDismissTimer = window.setTimeout(closeFactCard, 10000);
  }

  function closeFactCard() {
    if (!factCard || factCard.hidden) return;
    window.clearTimeout(factCardFadeTimer);
    window.clearTimeout(factCardDismissTimer);
    factCard.hidden = true;
    factCard.classList.remove("is-dismissing");
    if (lastCreature?.isConnected) lastCreature.focus({ preventScroll: true });
  }

  function getNearestField(region) {
    const fields = [...document.querySelectorAll(`.creature-bay[data-ocean-region="${region}"]`)];
    if (!fields.length) return null;
    const viewCenter = window.innerHeight * 0.52;
    return fields.sort((left, right) => {
      const leftBounds = left.getBoundingClientRect();
      const rightBounds = right.getBoundingClientRect();
      const distance = (bounds) => bounds.bottom < 0 ? Math.abs(bounds.bottom)
        : bounds.top > window.innerHeight ? bounds.top - window.innerHeight
          : Math.abs((bounds.top + bounds.bottom) / 2 - viewCenter);
      return distance(leftBounds) - distance(rightBounds);
    })[0];
  }

  function launchTracer(creature, source) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !source) return;
    const origin = source.getBoundingClientRect();
    const target = creature.getBoundingClientRect();
    const tracer = document.createElement("span");
    tracer.className = "sonar-tracer";
    tracer.setAttribute("aria-hidden", "true");
    tracer.style.left = `${origin.left + origin.width / 2}px`;
    tracer.style.top = `${origin.top + origin.height / 2}px`;
    tracer.style.setProperty("--tracer-x", `${target.left + target.width / 2 - origin.left - origin.width / 2}px`);
    tracer.style.setProperty("--tracer-y", `${target.top + target.height / 2 - origin.top - origin.height / 2}px`);
    document.body.append(tracer);
    tracer.addEventListener("animationend", () => tracer.remove(), { once: true });
  }

  function sampleAnimals(animals, count) {
    const pool = animals.slice();
    for (let index = pool.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(Math.random() * (index + 1));
      [pool[index], pool[swap]] = [pool[swap], pool[index]];
    }
    return pool.slice(0, Math.min(count, pool.length));
  }

  function sonarPing(source) {
    document.dispatchEvent(new CustomEvent("ocean:sonar", { detail: { source } }));
    const region = getRegionForDepth(currentDepth);
    if (!region || (currentDepth >= 1 && currentDepth <= 115) || (currentDepth >= 900 && currentDepth <= 1100)) {
      showSonarMessage("No marine contacts in this transition band. Hold position near a habitat.");
      return;
    }
    const field = getNearestField(region);
    if (!field) {
      showSonarMessage("No sonar receiver is available in this region.");
      return;
    }
    const regionalSpecies = species.filter((animal) => animal.region === region);
    const contacts = sampleAnimals(regionalSpecies, 8 + Math.floor(Math.random() * 3));
    showSonarMessage(`Sonar contact · Region ${region} · ${contacts.length} specimens marked.`);
    contacts.forEach((animal, index) => {
      const creature = renderCreature(animal, field, true);
      if (animal.isShark) {
        document.dispatchEvent(new CustomEvent("ocean:fish-revealed", { detail: { animal, button: creature } }));
      }
      window.setTimeout(() => launchTracer(creature, source), index * 75);
      window.setTimeout(() => {
        if (creature.isConnected) creature.remove();
      }, 16000);
    });
  }

  function updateShoreline() {
    if (!runway || !stage) return;
    const total = Math.max(1, runway.offsetHeight - window.innerHeight);
    const progress = Math.max(0, Math.min(1, -runway.getBoundingClientRect().top / total));
    stage.style.setProperty("--wash-height", `${12 + progress * 84}%`);
    stage.style.setProperty("--shore-remain", `${Math.max(0, 1 - progress * 1.5)}`);
    stage.style.setProperty("--shore-blur", `${Math.max(0, progress * 4)}px`);
    stage.style.setProperty("--castle-drift", `${progress * 24}px`);
    if (progress > .015) stage.dataset.eroding = "true";
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-species]");
    if (!button) return;
    const id = button.dataset.species;
    const crab = id === "shore-crab";
    const animal = crab ? {
      id: "shore-crab",
      name: "Shore Crab",
      rarity: "Common",
      rarityColor: catalog.rarities.Common.color,
      reward: 10,
      regionName: "Sandy shore · tidal pools",
      depthRange: "0m",
      fact: "Shore crabs can regrow a lost claw during a later molt."
    } : byId.get(id);
    if (!animal) return;

    const alreadyLogged = crab ? shoreCrabLogged : discoveries.has(animal.id);
    const reward = alreadyLogged ? 0 : animal.reward;
    showFactCard(animal, button, reward);
    document.dispatchEvent(new CustomEvent("ocean:fish-clicked", {
      detail: { animal, reward, firstDiscovery: !alreadyLogged }
    }));

    if (alreadyLogged) {
      showSonarMessage(`${animal.name} is already in your field log.`);
      return;
    }

    if (crab) {
      shoreCrabLogged = true;
      try {
        window.localStorage.setItem(crabStorageKey, "true");
      } catch (error) {
        console.warn("Could not save the shore-crab discovery in this browser.", error);
      }
    } else {
      discoveries.add(animal.id);
      saveDiscoveries();
    }
    awardCoins(button, reward, animal.rarity);
    document.dispatchEvent(new CustomEvent("ocean:fish-discovered", {
      detail: { animal, button, reward, firstDiscovery: true }
    }));
    showSonarMessage(`Logged ${animal.name}. +${reward.toLocaleString()} coins. ${animal.fact}`);
  });

  factCard?.querySelector("[data-fact-close]")?.addEventListener("click", closeFactCard);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeFactCard();
  });

  document.getElementById("sonar-button")?.addEventListener("click", (event) => sonarPing(event.currentTarget));
  document.getElementById("lab-sonar-button")?.addEventListener("click", (event) => sonarPing(event.currentTarget));

  function scheduleUpdate() {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      updateHud();
      scrollFrame = 0;
    });
  }

  populateBaselineCreatures();
  updateLoggedSpecies();
  updateHud();
  updateWallet(false);
  window.requestAnimationFrame(animateCreatures);
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
})();
