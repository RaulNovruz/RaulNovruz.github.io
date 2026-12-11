(() => {
  "use strict";

  if (document.body.dataset.oceanExperience === "shore-descent") {
    initializeShoreDescent();
    return;
  }

  function initializeShoreDescent() {
    const species = [
      {
        id: "clownfish", name: "Clownfish", zone: "sunlight", color: "#ff9f59", position: [82, 66],
        swim: [-50, 64], duration: 8, rise: 7,
        range: "Usually within the upper 15 m",
        fact: "Clownfish live among anemone tentacles, protected by a mucus coating."
      },
      {
        id: "turtle", name: "Green sea turtle", zone: "sunlight", color: "#96dba7", position: [88, 42],
        swim: [-94, 72], duration: 17, rise: 19,
        range: "Surface waters; deep dives can exceed 1,000 m",
        fact: "Green sea turtles can rest underwater for several hours between breaths."
      },
      {
        id: "shore-crab", name: "Shore crab", zones: ["shore"], color: "#ff9a70", position: [1, 31],
        range: "Tidal shore pools and coastal shallows",
        fact: "Shore crabs can regrow a lost claw during a later molt."
      },
      {
        id: "parrotfish", name: "Parrotfish", zone: "sunlight", color: "#f5a6bf", position: [78, 82],
        swim: [-74, 105], duration: 11, rise: 13,
        range: "Usually found in shallow tropical reefs, often above 30 m",
        fact: "Parrotfish scrape algae from coral and can produce sand by grinding bits of reef with their fused teeth."
      },
      {
        id: "seahorse", name: "Seahorse", zone: "sunlight", color: "#f1c778", position: [25, 72],
        swim: [-28, 35], duration: 14, rise: 20,
        range: "Shallow coastal habitats, commonly among seagrass and reefs",
        fact: "Male seahorses carry developing young in a brood pouch and give birth."
      },
      {
        id: "manta", name: "Giant oceanic manta ray", zone: "projects", color: "#a7c8e8", position: [61, 29],
        swim: [-130, 105], duration: 19, rise: 18,
        range: "Surface waters to more than 1,000 m",
        fact: "Manta rays can make deep dives while travelling between productive feeding areas."
      },
      {
        id: "octopus", name: "Common octopus", zone: "projects", color: "#e7a2c2", position: [77, 72],
        swim: [-67, 83], duration: 16, rise: 15,
        range: "Coastal seabeds, from shallow water to several hundred meters",
        fact: "An octopus can change its skin color and texture to blend into its surroundings."
      },
      {
        id: "moon-jelly", name: "Moon jellyfish", zone: "twilight-400", color: "#c5e8ff", position: [63, 54],
        swim: [-43, 37], duration: 23, rise: 30,
        range: "Mostly in coastal surface waters, commonly within the upper 200 m",
        fact: "Moon jellyfish have four horseshoe-shaped gonads visible through their translucent bells."
      },
      {
        id: "sea-angel", name: "Sea angel", zone: "twilight-400", color: "#ffc7e7", position: [31, 74],
        swim: [-28, 38], duration: 18, rise: 17,
        range: "Cold open water, from near the surface to several hundred meters",
        fact: "Sea angels are swimming sea slugs that beat wing-like lobes to move through the water."
      },
      {
        id: "dolphin", name: "Bottlenose dolphin", zones: ["twilight-600", "twilight-800"], color: "#9bd5dd", position: [69, 37],
        swim: [-115, 145], duration: 9, rise: 11,
        range: "Surface waters; typical dives reach tens to a few hundred meters",
        fact: "Dolphins use echolocation clicks to navigate and locate prey underwater."
      },
      {
        id: "lionfish", name: "Lionfish", zone: "twilight-600", color: "#ffae85", position: [25, 69],
        swim: [-40, 45], duration: 15, rise: 12,
        range: "Coral reefs and rocky habitats, usually in shallow to moderate depths",
        fact: "Lionfish spread their large pectoral fins to herd small fish toward their mouths."
      },
      {
        id: "sea-butterfly", name: "Sea butterfly", zone: "twilight-800", color: "#c9c4ff", position: [35, 69],
        swim: [-35, 44], duration: 21, rise: 18,
        range: "Open ocean, from the surface to hundreds of meters",
        fact: "Sea butterflies are tiny swimming snails that use wing-like lobes to drift through the water."
      },
      {
        id: "squid", name: "Giant squid", zone: "lock", color: "#d0a6e9", position: [62, 38],
        range: "Recorded from roughly 300 m to more than 1,000 m",
        fact: "Giant squid have exceptionally large eyes that help detect faint light."
      },
      {
        id: "barreleye", name: "Barreleye fish", zone: "lock", color: "#9be8da", position: [27, 73],
        swim: [-32, 42], duration: 17, rise: 12,
        range: "Deep ocean, recorded at several hundred meters and below",
        fact: "The barreleye's transparent head helps protect its tubular eyes, which can rotate toward prey."
      },
      {
        id: "anglerfish", name: "Deep-sea anglerfish", zone: "operations", color: "#c5e993", position: [69, 43],
        range: "Many species live hundreds to several thousand meters deep",
        fact: "Many deep-sea anglerfish use a bioluminescent lure to draw prey close."
      },
      {
        id: "jellyfish", name: "Atolla jellyfish", zone: "abyss", color: "#a2e8e9", position: [75, 61],
        range: "About 500–4,000 m",
        fact: "Atolla jellyfish can produce a bright, circling bioluminescent alarm display."
      }
    ];
    const drawings = {
      clownfish: '<path d="M12 43c17-21 45-22 63-1-18 20-46 19-63 1Zm63-1 19-20v40L75 42ZM37 25v35m17-35v34" fill="currentColor" stroke="rgba(3,20,34,.5)" stroke-width="3" stroke-linejoin="round"/><circle cx="27" cy="39" r="3" fill="#192b30"/>',
      turtle: '<path d="M22 42c0-17 18-27 36-19 12 5 17 17 10 28-7 11-22 13-34 7-8-4-12-9-12-16Zm44-2 17-8 9 5-2 11-17 3M32 29 20 18l-8 4 5 14m28 18-8 12-8-1 2-12m31-29 5-11 7 1-1 12m-18 38 3 9-6 3-7-8" fill="currentColor" stroke="rgba(3,20,34,.55)" stroke-width="2"/>',
      "shore-crab": '<path d="M24 37q-15-9-18-1m70 1q15-9 18-1M21 33 12 20m67 13 9-13M28 52l-9 9m18-6-4 11m31-11 4 11m9-14 9 9" fill="none" stroke="#a94732" stroke-width="5" stroke-linecap="round"/><ellipse cx="50" cy="39" rx="28" ry="20" fill="currentColor" stroke="#903b2c" stroke-width="3"/><circle cx="40" cy="22" r="6" fill="#fff1d2"/><circle cx="60" cy="22" r="6" fill="#fff1d2"/><circle cx="41" cy="22" r="2" fill="#2c2521"/><circle cx="59" cy="22" r="2" fill="#2c2521"/>',
      parrotfish: '<path d="M13 44c9-21 34-29 57-20 10 4 16 11 19 20-11 19-33 27-56 20-10-3-17-10-20-20Zm74 0 12-17v34L87 44Z" fill="currentColor" stroke="rgba(3,20,34,.55)" stroke-width="3" stroke-linejoin="round"/><path d="M31 28v32m13-37v40m13-39v37" fill="none" stroke="#f4e3bf" stroke-width="5"/><path d="M24 39q6-5 12 0m-9 10q6-5 12 0" fill="none" stroke="#263b43" stroke-width="2"/><circle cx="78" cy="39" r="3" fill="#142b35"/>',
      seahorse: '<path d="M57 15c-10-7-23 0-22 12 1 8 10 11 17 6 6-4 14 0 12 8-2 9-15 9-17 19-2 9 7 14 16 10 8-4 8-13 2-17 13 0 19-10 15-21-3-9-12-12-20-9 5-5 4-13-3-18Z" fill="currentColor" stroke="rgba(3,20,34,.5)" stroke-width="3"/><path d="m68 65 8 8m-23-1-4 8m18-60 12-5m-14-1 7-9" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="54" cy="22" r="2.5" fill="#152735"/>',
      manta: '<path d="M50 38C33 20 12 14 4 20c8 11 13 24 27 32-5 9-8 16-7 24 11-5 20-12 26-22 7 10 16 17 27 22 1-8-2-15-7-24 14-8 19-21 27-32-8-6-29 0-47 18Z" fill="currentColor"/><path d="M43 40c-4 12-3 23 7 33 11-10 11-21 7-33" fill="none" stroke="rgba(3,20,34,.55)" stroke-width="3"/>',
      octopus: '<path d="M28 43c0-15 9-25 22-25s22 10 22 25c-12 8-32 8-44 0Z" fill="currentColor" stroke="rgba(3,20,34,.5)" stroke-width="2"/><path d="M31 48c-9 8-2 19-10 26m20-23c-7 9 2 17-4 27m14-28c0 11-6 17 0 28m12-29c8 8 1 17 8 26m-1-27c12 5 8 15 17 20" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="43" cy="37" r="2" fill="#17283c"/><circle cx="57" cy="37" r="2" fill="#17283c"/>',
      dolphin: '<path d="M12 48c18-4 26-17 36-26 8 10 17 13 38 12-8 9-15 17-27 21-14 6-29 4-47-7Z" fill="currentColor"/><path d="m45 28 8-17 8 17m-36 19-14 16 19-8m33 1 11 12-2-18" fill="currentColor" stroke="currentColor" stroke-linejoin="round"/><circle cx="72" cy="39" r="2" fill="#162b36"/>',
      "moon-jelly": '<path d="M19 43c0-20 13-34 31-34s31 14 31 34c-16 13-46 13-62 0Z" fill="currentColor" opacity=".58" stroke="rgba(224,248,255,.9)" stroke-width="2"/><path d="M31 42c6-11 32-11 38 0m-31-1a7 7 0 1 0 14 0 7 7 0 1 0 14 0 7 7 0 1 0 14 0" fill="none" stroke="#fff4cc" stroke-width="3"/><path d="M26 48c-3 10 3 17 0 28m13-26c-2 9 3 17 1 27m12-27v27m12-27c2 10-2 18 2 27m11-28c4 11 0 18 5 26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
      "sea-angel": '<path d="M49 18c-6-11-18-10-22-1 9 2 13 8 15 16-13-9-25-3-24 8 10-3 18 0 25 7-13 1-18 12-11 19 8-7 16-9 26-5 10 4 18 2 21-5-9 1-15-3-20-9 13 4 24-3 22-13-9 5-18 5-27 1 13-7 14-19 5-24-2 8-7 13-13 16 3-7 4-11 3-15Z" fill="currentColor" stroke="rgba(255,255,255,.65)" stroke-width="2"/>',
      squid: '<path d="M50 11c17 0 25 14 23 30-2 13-11 18-23 18S29 54 27 41c-2-16 6-30 23-30Z" fill="currentColor"/><path d="M30 46c-6 12-17 18-13 30m24-15c-5 13-2 18-9 24m21-24c3 13-3 19 3 26m16-41c10 11 14 19 8 29m-36-41c0 7 4 11 6 13" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
      lionfish: '<path d="M18 45c10-20 36-26 57-15 10 5 15 11 18 17-10 17-34 23-55 16-11-4-17-10-20-18Z" fill="currentColor" stroke="rgba(3,20,34,.5)" stroke-width="2"/><path d="M35 32 19 15m30 11L43 7m17 16 3-17m8 25 17-14m-48 38L24 79m26-15-2 17m17-20 12 15" fill="none" stroke="#fff0d4" stroke-width="5" stroke-linecap="round"/><path d="M30 35 25 58m18-29-4 37m18-37-2 35m17-29-2 22" stroke="#8f4b4c" stroke-width="3"/><circle cx="79" cy="40" r="2.5" fill="#182634"/>',
      "sea-butterfly": '<path d="M50 38c-12-21-35-23-38-9 10 3 17 10 22 19-16-5-28 4-22 16 15-5 27-7 38-1 11-6 23-6 38 1 6-12-6-21-22-16 5-9 12-16 22-19-3-14-26-12-38 9Z" fill="currentColor" stroke="rgba(255,255,255,.7)" stroke-width="2"/><circle cx="44" cy="40" r="2" fill="#fff7df"/><circle cx="56" cy="40" r="2" fill="#fff7df"/>',
      barreleye: '<path d="M14 48c13-19 47-24 69-9 9 6 12 13 12 19-19 15-58 15-81-1Z" fill="currentColor" stroke="rgba(3,20,34,.5)" stroke-width="3"/><path d="M40 43c0-17 5-25 12-25s12 8 12 25" fill="rgba(191,255,235,.28)" stroke="#d7fff1" stroke-width="3"/><ellipse cx="47" cy="37" rx="3" ry="6" fill="#d5ff9f"/><ellipse cx="57" cy="37" rx="3" ry="6" fill="#d5ff9f"/><path d="m87 49 11-5-3 12" fill="currentColor"/><circle cx="78" cy="48" r="2.5" fill="#142839"/>',
      anglerfish: '<path d="M19 42c0-19 20-28 41-24 18 4 26 19 18 32-9 14-35 17-50 7-6-4-9-9-9-15Z" fill="currentColor"/><path d="M28 52 15 69l19-9m32-21 22-12-5 22-17-2M49 22c1-14 5-17 11-19" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle class="creature-glow" cx="62" cy="3" r="5" fill="#efffa2"/><circle cx="66" cy="35" r="3" fill="#071629"/>',
      jellyfish: '<path d="M21 39c0-18 13-29 29-29s29 11 29 29c-16 9-42 9-58 0Z" fill="currentColor" opacity=".85"/><path d="M25 43c-4 14 3 18-1 31m13-29c-4 12 4 17 0 31m14-31c2 14-4 19 1 32m13-33c5 13-3 18 5 29m6-34c7 12 2 20 8 28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M32 29c5-7 19-10 29-3" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="2"/>'
    };
    const depthStops = [
      [0, [10, 129, 125]], [100, [17, 121, 133]], [200, [22, 111, 130]],
      [400, [29, 94, 122]], [600, [34, 76, 112]], [800, [35, 62, 99]],
      [1000, [31, 51, 91]], [2000, [16, 29, 57]], [3500, [7, 15, 31]],
      [4200, [3, 8, 17]], [5000, [1, 3, 8]]
    ];
    const pageSections = [...document.querySelectorAll("[data-depth]")].sort(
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
    let lastCreature = null;
    const stateKey = "shore-descent-species";
    const coinStateKey = "shore-descent-coins";
    let discoveries = new Set();
    let coins = 0;
    let currentDepth = 0;
    let scrollFrame = 0;
    let sonarTimer = 0;

    try {
      const saved = JSON.parse(window.localStorage.getItem(stateKey) || "[]");
      if (Array.isArray(saved)) discoveries = new Set(saved.filter((id) => species.some((animal) => animal.id === id)));
      const savedCoins = Number(window.localStorage.getItem(coinStateKey) || 0);
      if (Number.isSafeInteger(savedCoins) && savedCoins >= 0) coins = savedCoins;
    } catch (error) {
      console.warn("Could not load saved shore-descent expedition progress.", error);
    }
    if (coinValue) coinValue.textContent = String(coins);

    function renderCreature(animal, field, collectible) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "creature-button";
      button.dataset.species = animal.id;
      button.setAttribute("aria-label", `Log ${animal.name}. ${animal.fact}`);
      button.setAttribute("aria-pressed", discoveries.has(animal.id) ? "true" : "false");
      const position = animal.positions?.[field.dataset.creatureZone] || animal.position;
      button.style.left = `${collectible ? 35 + Math.random() * 48 : position[0]}%`;
      button.style.top = `${collectible ? 27 + Math.random() * 47 : position[1]}%`;
      button.style.setProperty("--creature-color", animal.color);
      const swimPath = animal.swim || [-58, 64];
      button.style.setProperty("--swim-from", `${collectible ? -75 : swimPath[0]}px`);
      button.style.setProperty("--swim-to", `${collectible ? 75 : swimPath[1]}px`);
      button.style.setProperty("--swim-rise", `${-(animal.rise || 12)}px`);
      button.style.setProperty("--swim-duration", `${(animal.duration || 11) + Math.random() * 3}s`);
      button.style.setProperty("--swim-delay", `${-Math.random() * 6}s`);
      button.title = `${animal.name} — select to log`;
      if (collectible) button.classList.add("swim-sonar");
      if (discoveries.has(animal.id)) button.classList.add("is-logged");
      button.innerHTML = `<svg viewBox="0 0 100 84" role="presentation" focusable="false">${drawings[animal.id]}</svg>`;
      field.append(button);
      return button;
    }

    document.querySelectorAll(".creature-bay[data-creature-zone]").forEach((field) => {
      const zone = field.dataset.creatureZone;
      species.filter((animal) => animal.id !== "shore-crab" && (animal.zone === zone || animal.zones?.includes(zone)))
        .forEach((animal) => renderCreature(animal, field, false));
    });
    document.querySelectorAll("[data-species]").forEach((button) => {
      const logged = discoveries.has(button.dataset.species);
      button.classList.toggle("is-logged", logged);
      button.setAttribute("aria-pressed", String(logged));
    });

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

    function updateHud() {
      currentDepth = getDepth();
      const light = currentDepth === 0 ? 100 : Math.max(0, 100 * Math.exp(-currentDepth / 400));
      const visibleLight = light < .5 ? 0 : Math.round(light);
      const zone = currentDepth < 200 ? "Epipelagic · Sunlight"
        : currentDepth < 1000 ? "Mesopelagic · Twilight"
          : currentDepth < 4000 ? "Bathypelagic · Midnight"
            : "Abyssopelagic · Abyss";
      document.documentElement.style.setProperty("--depth-color", interpolateColor(currentDepth));
      document.documentElement.style.setProperty("--sunbeam-opacity", `${Math.min(.62, light / 100 * .62)}`);
      if (depthValue) depthValue.textContent = `${currentDepth.toLocaleString()} m`;
      if (depthKmValue) depthKmValue.textContent = `${(currentDepth / 1000).toFixed(1)} km`;
      if (zoneValue) zoneValue.textContent = zone;
      if (lightValue) lightValue.textContent = `${visibleLight}%`;
      if (lightMeter) lightMeter.setAttribute("aria-valuenow", String(visibleLight));
      if (lightMeterFill) lightMeterFill.style.width = `${light}%`;
      if (speciesValue) speciesValue.textContent = `${discoveries.size}/${species.length}`;
      updateShoreline();
      updateActiveShip();
      document.dispatchEvent(new CustomEvent("ocean:depth", { detail: { depth: currentDepth } }));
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

    function saveDiscoveries() {
      try {
        window.localStorage.setItem(stateKey, JSON.stringify([...discoveries]));
      } catch (error) {
        console.warn("Could not save shore-descent discoveries in this browser.", error);
      }
      if (speciesValue) speciesValue.textContent = `${discoveries.size}/${species.length}`;
    }

    function awardCoins(creature) {
      coins += 10;
      if (coinValue) coinValue.textContent = String(coins);
      if (coinPurse) {
        coinPurse.classList.remove("is-counting");
        void coinPurse.offsetWidth;
        coinPurse.classList.add("is-counting");
        window.setTimeout(() => coinPurse.classList.remove("is-counting"), 650);
      }
      const reward = document.createElement("span");
      reward.className = "coin-float";
      reward.setAttribute("aria-hidden", "true");
      reward.textContent = "+10 COINS";
      creature.append(reward);
      reward.addEventListener("animationend", () => reward.remove(), { once: true });
      try {
        window.localStorage.setItem(coinStateKey, String(coins));
      } catch (error) {
        console.warn("Could not save expedition coins in this browser.", error);
      }
    }

    function showSonarMessage(message) {
      if (!sonarMessage) return;
      sonarMessage.textContent = message;
      window.clearTimeout(sonarTimer);
      sonarTimer = window.setTimeout(() => { sonarMessage.textContent = ""; }, 6500);
    }

    function sonarPing() {
      document.dispatchEvent(new CustomEvent("ocean:sonar"));
      const unlogged = species.filter((animal) => !discoveries.has(animal.id));
      if (!unlogged.length) {
        showSonarMessage("All sixteen field records are logged. The deep is yours to explore.");
        return;
      }
      const target = unlogged[Math.floor(Math.random() * unlogged.length)];
      const nearestSection = [...pageSections].reverse().find((section) => Number(section.dataset.depth) <= currentDepth);
      const field = nearestSection?.querySelector(".creature-bay");
      showSonarMessage(`Sonar contact: ${target.name}. A glowing specimen has surfaced nearby.`);
      if (field) {
        const collectible = renderCreature(target, field, true);
        window.setTimeout(() => collectible.remove(), 12000);
      }
    }

    function showFactCard(animal, creature) {
      if (!factCard) return;
      lastCreature = creature;
      factCard.querySelector("#marine-fact-title").textContent = animal.name;
      factCard.querySelector(".marine-fact-range").textContent = `Depth range · ${animal.range}`;
      factCard.querySelector(".marine-fact-copy").textContent = animal.fact;
      factCard.hidden = false;
    }

    function closeFactCard() {
      if (!factCard || factCard.hidden) return;
      factCard.hidden = true;
      lastCreature?.focus();
    }

    document.addEventListener("click", (event) => {
      const creature = event.target.closest("[data-species]");
      if (!creature) return;
      const animal = species.find((entry) => entry.id === creature.dataset.species);
      if (!animal) return;
      showFactCard(animal, creature);
      if (discoveries.has(animal.id)) {
        showSonarMessage(`${animal.name}: ${animal.fact}`);
        return;
      }
      discoveries.add(animal.id);
      document.querySelectorAll("[data-species]").forEach((button) => {
        if (button.dataset.species !== animal.id) return;
        button.classList.add("is-logged");
        button.setAttribute("aria-pressed", "true");
      });
      awardCoins(creature);
      saveDiscoveries();
      showSonarMessage(`Logged ${animal.name}. ${animal.fact}`);
    });

    factCard?.querySelector("[data-fact-close]")?.addEventListener("click", closeFactCard);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeFactCard();
    });
    document.getElementById("sonar-button")?.addEventListener("click", sonarPing);
    document.getElementById("lab-sonar-button")?.addEventListener("click", sonarPing);

    function scheduleUpdate() {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        updateHud();
        scrollFrame = 0;
      });
    }

    updateHud();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
  }

  const species = [
    {
      id: "clownfish", name: "Clownfish", scientific: "Amphiprioninae",
      range: "1–15 m", zone: "sunlight", className: "swim-right",
      image: "assets/clownfish.jpg",
      fact: "Clownfish live among the stinging tentacles of sea anemones. A mucus coating helps protect them, while the fish can help defend the anemone from some predators.",
      color: "#ff9f59", position: [18, 30]
    },
    {
      id: "turtle", name: "Green sea turtle", scientific: "Chelonia mydas",
      range: "Surface to 1,200 m", zone: "sunlight", className: "swim-left",
      image: "assets/green-turtle.jpg",
      fact: "Green sea turtles can rest underwater for several hours between breaths. Their dives vary with activity, habitat, and age.",
      color: "#93d5aa", position: [68, 56]
    },
    {
      id: "manta", name: "Giant oceanic manta ray", scientific: "Mobula birostris",
      range: "Surface to at least 1,000 m", zone: "twilight", className: "swim-left",
      image: "assets/manta-ray.jpg",
      fact: "Manta rays can make deep dives while travelling between productive feeding areas. Their broad pectoral fins let them glide through the water.",
      color: "#a6caef", position: [49, 37]
    },
    {
      id: "squid", name: "Giant squid", scientific: "Architeuthis dux",
      range: "About 300–1,000 m", zone: "midnight", className: "swim-right",
      fact: "Giant squid have the largest eyes known in the animal kingdom, an adaptation that helps detect faint light in the deep sea.",
      color: "#d0a6e9", position: [66, 42]
    },
    {
      id: "anglerfish", name: "Deep-sea anglerfish", scientific: "Lophiiformes",
      range: "About 200–2,000 m", zone: "abyss", className: "swim-left",
      image: "assets/anglerfish.jpg",
      fact: "Many deep-sea anglerfish use a glowing lure to draw prey close. In several species, the light is produced by symbiotic bacteria.",
      color: "#b9efa2", position: [27, 38]
    },
    {
      id: "jellyfish", name: "Atolla jellyfish", scientific: "Atolla wyvillei",
      range: "About 500–4,000 m", zone: "abyss", className: "jelly-drift",
      image: "assets/atolla-jellyfish.jpg",
      fact: "When threatened, this deep-sea jelly can produce a bright, circling display of bioluminescence—sometimes called an alarm response.",
      color: "#9ce5e8", position: [70, 67]
    }
  ];

  const stateKey = "ocean-descent-discoveries";
  let discoveries = new Set();
  try {
    const saved = JSON.parse(window.localStorage.getItem(stateKey) || "[]");
    if (Array.isArray(saved)) discoveries = new Set(saved.filter((id) => species.some((animal) => animal.id === id)));
  } catch (error) {
    console.warn("Could not load saved marine discoveries.", error);
  }

  const depthValue = document.getElementById("depth-value");
  const zoneValue = document.getElementById("zone-value");
  const pressureValue = document.getElementById("pressure-value");
  const speciesValue = document.getElementById("species-value");
  const card = document.getElementById("field-card");
  const sonarButton = document.getElementById("sonar-button");
  const sonarMessage = document.getElementById("sonar-message");
  const logButton = document.getElementById("log-species");
  const zones = [...document.querySelectorAll(".depth-section[data-depth]")];
  const zoneNames = {
    sunlight: "Epipelagic · Sunlight",
    twilight: "Mesopelagic · Twilight",
    midnight: "Bathypelagic · Midnight",
    abyss: "Abyssopelagic · Abyss"
  };
  let activeSpecies = null;
  let lastScrollUpdate = 0;
  let sonarTimer = 0;

  function creatureSvg(id) {
    const drawings = {
      clownfish: '<path d="M17 37c15-19 42-19 56 0-14 19-41 19-56 0Zm56 0 17-17v34L73 37ZM42 23v28m15-25v22" fill="currentColor" stroke="rgba(3,20,34,.5)" stroke-width="3" stroke-linejoin="round"/><circle cx="31" cy="34" r="2.5" fill="#062035"/>',
      turtle: '<path d="M21 39c0-15 17-24 34-17 11 4 15 15 10 24-5 10-19 13-31 7-8-4-13-8-13-14Zm43-2 17-8 9 4-2 10-17 3M31 27 20 18l-7 3 5 13m26 17-8 12-8-1 2-12m31-27 5-11 7 1-1 12m-19 37 2 9-6 3-7-8" fill="currentColor" stroke="rgba(3,20,34,.5)" stroke-width="2"/>',
      manta: '<path d="M50 36c-16-16-37-22-45-18 7 10 12 23 25 31-4 9-8 16-7 25 11-5 20-12 27-22 7 10 16 17 27 22 1-9-3-16-7-25 13-8 18-21 25-31-8-4-29 2-45 18Z" fill="currentColor"/><path d="M43 40c-4 12-4 23 7 33 11-10 11-21 7-33" fill="none" stroke="rgba(3,20,34,.55)" stroke-width="3"/>',
      squid: '<path d="M50 11c17 0 25 14 23 30-2 13-11 18-23 18S29 54 27 41c-2-16 6-30 23-30Z" fill="currentColor"/><path d="M30 46c-6 12-17 18-13 30m24-15c-5 13-2 18-9 24m21-24c3 13-3 19 3 26m16-41c10 11 14 19 8 29m-36-41c0 7 4 11 6 13" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
      anglerfish: '<path d="M19 42c0-19 20-28 41-24 18 4 26 19 18 32-9 14-35 17-50 7-6-4-9-9-9-15Z" fill="currentColor"/><path d="M28 52 15 69l19-9m32-21 22-12-5 22-17-2M49 22c1-14 5-17 11-19" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle class="creature-glow" cx="62" cy="3" r="5" fill="#eaff9b"/><circle cx="66" cy="35" r="3" fill="#071629"/>',
      jellyfish: '<path d="M21 39c0-18 13-29 29-29s29 11 29 29c-16 9-42 9-58 0Z" fill="currentColor" opacity=".85"/><path d="M25 43c-4 14 3 18-1 31m13-29c-4 12 4 17 0 31m14-31c2 14-4 19 1 32m13-33c5 13-3 18 5 29m6-34c7 12 2 20 8 28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M32 29c5-7 19-10 29-3" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="2"/>'
    };
    return `<svg viewBox="0 0 100 84" role="presentation" focusable="false">${drawings[id]}</svg>`;
  }

  function setCreatureVisual(target, animal) {
    if (!animal.image) {
      target.innerHTML = creatureSvg(animal.id);
      return;
    }

    const image = document.createElement("img");
    image.className = "species-photo";
    image.src = animal.image;
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => {
      target.innerHTML = creatureSvg(animal.id);
    }, { once: true });
    target.replaceChildren(image);
  }

  function renderCreatures() {
    document.querySelectorAll(".creature-field").forEach((field, fieldIndex) => {
      const fieldZone = field.closest("[data-zone]")?.dataset.zone;
      species.filter((animal) => animal.zone === fieldZone).forEach((animal, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `creature-button ${animal.className}`;
        button.setAttribute("aria-label", `Open marine biology field card: ${animal.name}`);
        button.dataset.species = animal.id;
        button.style.left = `${Math.min(83, animal.position[0] + (fieldIndex % 3) * 3)}%`;
        button.style.top = `${Math.min(82, animal.position[1] + (fieldIndex % 2) * 7)}%`;
        button.style.color = animal.color;
        button.style.setProperty("--swim-duration", `${8 + ((index + fieldIndex) % 4) * 1.8}s`);
        button.style.setProperty("--creature-tint", animal.color);
        setCreatureVisual(button, animal);
        field.append(button);
      });
    });
  }

  function updateHud() {
    if (!zones.length) return;
    const scrollPosition = window.scrollY;
    let before = zones[0];
    let after = zones[zones.length - 1];
    for (let index = 0; index < zones.length - 1; index += 1) {
      if (scrollPosition < zones[index + 1].offsetTop) {
        before = zones[index];
        after = zones[index + 1];
        break;
      }
      before = zones[index + 1];
      after = before;
    }
    const start = before.offsetTop;
    const end = after.offsetTop;
    const fraction = end === start ? 0 : Math.max(0, Math.min(1, (scrollPosition - start) / (end - start)));
    const depth = Math.round(Number(before.dataset.depth) +
      (Number(after.dataset.depth) - Number(before.dataset.depth)) * fraction);
    const zone = depth < 200 ? "sunlight" : depth < 1000 ? "twilight" : depth < 4000 ? "midnight" : "abyss";
    if (depthValue) depthValue.innerHTML = `${depth.toLocaleString()}<span>m</span>`;
    if (zoneValue) zoneValue.textContent = zoneNames[zone];
    if (pressureValue) pressureValue.textContent = `${(1 + depth / 10).toFixed(1)} ATM`;
    if (speciesValue) speciesValue.textContent = `${discoveries.size}/${species.length}`;
  }

  function saveDiscoveries() {
    try {
      window.localStorage.setItem(stateKey, JSON.stringify([...discoveries]));
    } catch (error) {
      console.warn("Could not save marine discoveries in this browser.", error);
    }
    updateHud();
  }

  function openFieldCard(animal) {
    if (!card || !animal) return;
    activeSpecies = animal;
    setCreatureVisual(document.getElementById("card-icon"), animal);
    document.getElementById("card-icon").style.color = animal.color;
    document.getElementById("card-title").textContent = animal.name;
    document.getElementById("card-scientific").textContent = animal.scientific;
    document.getElementById("card-range").textContent = animal.range;
    document.getElementById("card-fact").textContent = animal.fact;
    logButton.disabled = discoveries.has(animal.id);
    logButton.innerHTML = logButton.disabled ? "Discovery logged ✓" : 'Log discovery <span aria-hidden="true">＋</span>';
    if (!card.open) card.showModal();
  }

  function showSonarMessage(message) {
    if (!sonarMessage) return;
    sonarMessage.textContent = message;
    window.clearTimeout(sonarTimer);
    sonarTimer = window.setTimeout(() => { sonarMessage.textContent = ""; }, 6000);
  }

  renderCreatures();
  updateHud();
  window.addEventListener("scroll", () => {
    if (lastScrollUpdate) return;
    lastScrollUpdate = window.requestAnimationFrame(() => {
      updateHud();
      lastScrollUpdate = 0;
    });
  }, { passive: true });
  window.addEventListener("resize", updateHud);

  document.addEventListener("click", (event) => {
    const creature = event.target.closest("[data-species]");
    if (creature) {
      const animal = species.find((entry) => entry.id === creature.dataset.species);
      openFieldCard(animal);
    }
  });

  if (logButton) {
    logButton.addEventListener("click", () => {
      if (!activeSpecies || discoveries.has(activeSpecies.id)) return;
      discoveries.add(activeSpecies.id);
      saveDiscoveries();
      logButton.disabled = true;
      logButton.textContent = "Discovery logged ✓";
    });
  }

  if (sonarButton) {
    sonarButton.addEventListener("click", () => {
      const pulse = document.createElement("span");
      pulse.className = "sonar-pulse";
      pulse.setAttribute("aria-hidden", "true");
      document.body.append(pulse);
      pulse.addEventListener("animationend", () => pulse.remove(), { once: true });
      const unlogged = species.filter((animal) => !discoveries.has(animal.id));
      const candidate = unlogged[Math.floor(Math.random() * unlogged.length)];
      if (!candidate) {
        showSonarMessage("All six species logged. The deep is yours to explore.");
        return;
      }
      showSonarMessage(`Sonar contact: ${candidate.name}. A specimen is ready to inspect.`);
      const button = document.createElement("button");
      button.type = "button";
      button.className = `creature-button sonar-collectible ${candidate.className}`;
      button.setAttribute("aria-label", `Open sonar collectible: ${candidate.name}`);
      button.dataset.species = candidate.id;
      button.style.left = `${42 + Math.random() * 24}%`;
      button.style.top = `${40 + Math.random() * 26}%`;
      button.style.color = candidate.color;
      button.style.setProperty("--creature-tint", candidate.color);
      setCreatureVisual(button, candidate);
      const screenCenter = window.innerHeight * 0.55;
      const activeSection = zones.find((section) => {
        const bounds = section.getBoundingClientRect();
        return bounds.top <= screenCenter && bounds.bottom >= screenCenter;
      });
      const activeField = activeSection && activeSection.querySelector(".creature-field");
      if (activeField) {
        activeField.append(button);
        window.setTimeout(() => button.remove(), 10000);
      }
    });
  }
})();
