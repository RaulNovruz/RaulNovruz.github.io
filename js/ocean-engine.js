(() => {
  "use strict";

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
