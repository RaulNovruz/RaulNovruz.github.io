(() => {
  "use strict";

  const rarities = Object.freeze({
    Common: Object.freeze({ color: "#86efac", minReward: 15, maxReward: 50 }),
    Uncommon: Object.freeze({ color: "#22c55e", minReward: 50, maxReward: 130 }),
    Rare: Object.freeze({ color: "#3b82f6", minReward: 150, maxReward: 320 }),
    Epic: Object.freeze({ color: "#a855f7", minReward: 550, maxReward: 850 }),
    Mythic: Object.freeze({ color: "#ef4444", minReward: 1800, maxReward: 2600 }),
    Legendary: Object.freeze({ color: "#facc15", minReward: 5000, maxReward: 7500 }),
    Raullion: Object.freeze({ color: "rainbow", minReward: 25000, maxReward: 50000 })
  });

  const regions = Object.freeze([
    Object.freeze({ id: 1, name: "Sunlit Reef & Epipelagic Shallows", minDepth: 120, maxDepth: 360 }),
    Object.freeze({ id: 2, name: "Upper Twilight & Coral Drop-Off", minDepth: 380, maxDepth: 850 }),
    Object.freeze({ id: 3, name: "Bathypelagic Midnight Zone", minDepth: 1120, maxDepth: 1920 }),
    Object.freeze({ id: 4, name: "Abyssal Plains", minDepth: 2000, maxDepth: 3800 }),
    Object.freeze({ id: 5, name: "Hadal Trench", minDepth: 4000, maxDepth: 5000 })
  ]);

  const records = [
    ["clownfish", "Clownfish", "Common", 15, "reef-fish", "#f58a42", "Symbiotic anemone dweller immune to stinging tentacles."],
    ["blue-tang", "Blue Tang", "Common", 15, "tang", "#4b8ff0", "Uses sharp caudal tail spines to deter reef predators."],
    ["yellowtail-damselfish", "Yellowtail Damselfish", "Common", 20, "damselfish", "#e7d34e", "Fiercely territorial reef gardener that farms algae."],
    ["parrotfish", "Parrotfish", "Uncommon", 50, "parrotfish", "#43c8aa", "Grinds coral rock with a beak-like jaw, creating white beach sand."],
    ["lionfish", "Lionfish", "Uncommon", 65, "lionfish", "#ec9879", "Fans venomous striped spines to corner small reef prey."],
    ["green-sea-turtle", "Green Sea Turtle", "Rare", 150, "turtle", "#70bd83", "Navigates thousands of kilometers using Earth's magnetic field."],
    ["reef-manta-ray", "Reef Manta Ray", "Rare", 200, "ray", "#86b6ee", "Glides gracefully with a 4-meter wingspan while filter-feeding plankton."],
    ["hammerhead-shark", "Hammerhead Shark", "Epic", 550, "hammerhead", "#a184dc", "Wide-set eyes give 360-degree vision while electro-sensors detect buried prey.", true],
    ["golden-seahorse", "Golden Seahorse", "Legendary", 5000, "seahorse", "#e8bf51", "Anchors to coral with a prehensile tail and changes color to match surroundings."],
    ["caspian-prism-sturgeon", "Caspian Prism Sturgeon", "Raullion", 25000, "sturgeon", "#90c9c4", "Ancient armored relic of the Caspian Sea shimmering with prismatic scales."],

    ["atlantic-mackerel", "Atlantic Mackerel", "Common", 20, "mackerel", "#62b4d7", "High-speed pelagic swimmer that must keep moving to breathe."],
    ["flying-fish", "Flying Fish", "Common", 25, "flying-fish", "#8cc9a5", "Launches out of waves at 60 km/h, gliding over 200 meters on wing-like fins."],
    ["moon-jellyfish", "Moon Jellyfish", "Common", 25, "jelly", "#a5e8f4", "Translucent drifter propelled by rhythmic contractions of its bell."],
    ["moray-eel", "Moray Eel", "Uncommon", 70, "moray", "#a4bf66", "Possesses a second set of pharyngeal jaws that launch forward to grab prey."],
    ["great-barracuda", "Great Barracuda", "Uncommon", 80, "barracuda", "#9eb8b6", "Torpedo-shaped ambush hunter capable of bursts up to 58 km/h."],
    ["bluefin-tuna", "Bluefin Tuna", "Rare", 180, "tuna", "#668fd3", "Warm-blooded ocean sprinter able to cross entire ocean basins."],
    ["oceanic-whitetip-shark", "Oceanic Whitetip Shark", "Epic", 600, "whitetip", "#a18ad1", "Deep-water apex nomad recognizable by white-tipped paddle fins.", true],
    ["ocean-sunfish", "Ocean Sunfish (Mola Mola)", "Epic", 700, "sunfish", "#b698d8", "Heaviest bony fish on Earth, weighing over 1,000 kg."],
    ["leviathan-whale-shark", "Leviathan Whale Shark", "Mythic", 1800, "whale-shark", "#e87878", "Largest known living fish species, reaching lengths over 12 meters.", true],
    ["celestial-sailfish", "Celestial Sun-Crown Sailfish", "Legendary", 5500, "sailfish", "#eac25c", "Fastest fish in the sea, slicing water at speeds exceeding 100 km/h."],

    ["lanternfish", "Lanternfish", "Common", 30, "lanternfish", "#8fc6bd", "Rows of glowing photophores camouflage its silhouette from predators below."],
    ["bristlemouth", "Bristlemouth", "Common", 30, "bristlemouth", "#92a5bd", "The most abundant vertebrate on Earth, dwelling in total darkness."],
    ["silver-hatchetfish", "Silver Hatchetfish", "Uncommon", 90, "hatchetfish", "#a9c5c6", "Mirror-like scales and downward bioluminescence erase its shadow."],
    ["glass-squid", "Glass Squid", "Uncommon", 100, "glass-squid", "#9edbdb", "Nearly 100% transparent body hides everything except its optic nerve."],
    ["barreleye-fish", "Barreleye Fish", "Rare", 220, "barreleye", "#8bd4c8", "Features a transparent fluid-filled dome head with upward-rotating tubular eyes."],
    ["vampire-squid", "Vampire Squid", "Epic", 650, "vampire-squid", "#9a79c6", "Ejects clouds of sticky bioluminescent mucus instead of black ink."],
    ["goblin-shark", "Goblin Shark", "Mythic", 2000, "goblin-shark", "#db777b", "Living fossil with a blade-like snout and slingshot-protruding jaws.", true],
    ["giant-oarfish", "Giant Oarfish", "Mythic", 2200, "oarfish", "#e18491", "Ribbon-like serpent fish growing up to 11 meters long."],
    ["sovereign-coelacanth", "Sovereign Abyssal Coelacanth", "Legendary", 6000, "coelacanth", "#d0b253", "Prehistoric lobe-finned fish thought extinct for 66 million years."],
    ["chromatic-nautilus", "Chromatic Astral Nautilus", "Raullion", 30000, "nautilus", "#8fc9d3", "Chambered living fossil radiating rainbow bioluminescence across the midnight zone."],

    ["deep-sea-cucumber", "Deep-Sea Sea Cucumber", "Common", 35, "sea-cucumber", "#b1a77b", "Recycles marine snow across the muddy abyssal seafloor."],
    ["tripod-fish", "Tripod Fish", "Common", 40, "tripod-fish", "#92a9ad", "Stands motionless on three elongated meter-long fin rays facing the current."],
    ["rattail-grenadier", "Rattail Grenadier", "Uncommon", 110, "grenadier", "#91ad9a", "Sensitive lateral line detects tiny vibrations in pitch-black water."],
    ["dumbo-octopus", "Dumbo Octopus", "Rare", 250, "dumbo-octopus", "#d498c5", "Flaps ear-like fins to hover gracefully above abyssal plains."],
    ["giant-isopod", "Giant Isopod", "Rare", 280, "isopod", "#9d9cc0", "Armored deep-sea crustacean capable of surviving years without food."],
    ["gulper-eel", "Gulper Pelican Eel", "Epic", 750, "gulper-eel", "#a483cc", "Unhinges a massive pouch-like jaw to swallow prey larger than itself."],
    ["black-dragonfish", "Black Dragonfish", "Epic", 800, "dragonfish", "#8b82b7", "Emits invisible infrared light beneath its eyes to hunt unseen."],
    ["frilled-shark", "Frilled Shark", "Mythic", 2400, "frilled-shark", "#d87979", "Eel-bodied ancient shark lined with 300 trident-shaped teeth.", true],
    ["phantom-angler", "Bioluminescent Phantom Angler", "Legendary", 6800, "angler", "#d2b45a", "Dangles a symbiotic bacterial lantern to lure prey in absolute darkness."],
    ["pearl-eater-leviathan", "Raullion Pearl-Eater Leviathan", "Raullion", 35000, "leviathan", "#86c4d2", "Mythic guardian of the giant clams, trailing shimmering spectrum waves."],

    ["hadal-amphipod", "Hadal Amphipod", "Common", 45, "amphipod", "#a7bd94", "Survives crushing 500-atmosphere trench pressure with specialized cell membranes."],
    ["trench-cusk-eel", "Trench Cusk Eel", "Common", 50, "cusk-eel", "#91a4a9", "Roams barren trench slopes scavenging organic falls."],
    ["mariana-snailfish", "Mariana Snailfish", "Uncommon", 130, "snailfish", "#c5a6bf", "Gelatinous, scaleless survivor thriving below 4,500 meters."],
    ["neon-comb-jelly", "Neon Comb Jelly", "Rare", 300, "comb-jelly", "#8ad9e7", "Rows of microscopic cilia diffract light into pulsing neon waves."],
    ["abyssal-sea-pig", "Abyssal Sea Pig", "Rare", 320, "sea-pig", "#d39ba1", "Uses hydraulic tube legs to walk across the deepest ocean mud."],
    ["common-fangtooth", "Common Fangtooth", "Epic", 850, "fangtooth", "#9778bd", "Has the largest teeth relative to body size of any known fish."],
    ["megamouth-shark", "Megamouth Shark", "Mythic", 2500, "megamouth", "#dd777b", "Rare deep-water filter shark with luminous lips that attract plankton.", true],
    ["hydrothermal-scale-worm", "Hydrothermal Scale Worm", "Mythic", 2600, "scale-worm", "#d66c61", "Thrives beside superheated mineral vents on the trench floor."],
    ["magma-vent-dragonfish", "Emperor Magma-Vent Dragonfish", "Legendary", 7500, "magma-dragonfish", "#e0aa43", "Gold-plated trench apex predator bathed in volcanic vent glow."],
    ["infinite-raullion", "The Infinite Raullion", "Raullion", 50000, "infinite-raullion", "#83d1db", "Ultimate sovereign of the 5,000m Hadal floor, radiating a full-spectrum aura."]
  ];

  const species = records.map((record, index) => {
    const [id, name, rarity, reward, visual, color, fact, isShark] = record;
    const region = regions[Math.floor(index / 10)];
    return Object.freeze({
      id,
      name,
      rarity,
      rarityColor: rarities[rarity].color,
      reward,
      visual,
      color,
      fact,
      isShark: Boolean(isShark),
      region: region.id,
      regionName: `Region ${region.id} · ${region.name}`,
      depthRange: `${region.minDepth.toLocaleString()}–${region.maxDepth.toLocaleString()}m`
    });
  });

  const byId = new Map(species.map((animal) => [animal.id, animal]));
  window.OceanFishCatalog = Object.freeze({
    rarities,
    regions,
    species: Object.freeze(species),
    byId
  });
})();
