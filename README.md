# Raul Novruz — Ocean Descent Portfolio

A static, vanilla HTML/CSS/JavaScript portfolio whose home page is one continuous descent from a stylized sandy shore to 5,000 meters. The older About, Projects, and Blog pages remain available as companion pages. There are no JavaScript framework or build-step dependencies.

## The single-page expedition

- **Shore, 0m:** A top-down illustrated beach, carved name, two detailed sandcastles, a profile-photo turret with an SVG fallback, scuttling crabs, and a scroll-responsive wash that erodes the scene.
- **Marine field guide, 120–5,000m:** Fifty original SVG species are arranged across five depth regions, with strict no-fish bands at the shore and around the 1km lock. Each region has a baseline population before sonar is used; sonar reveals eight to ten contacts with HUD-to-creature tracer sprites.
- **Rarity and coin economy:** Common through Raullion species have distinct rank colors, exact catalogued rewards, discovery particles, and an encyclopedia counter. Each species pays out once per browser profile; clickable shore crabs remain a separate 10-coin shore bonus.
- **Procedural sound:** A lazily unlocked Web Audio engine crossfades beach surf into underwater pads and synthesizes sonar, splash, chest, coin, shark, anchor, and lock sounds. The HUD includes mute and volume controls; no audio files are downloaded.
- **Shoreline entry:** Crossing the 100m mark in either direction triggers a splash-particle burst and synthesized water impact.
- **Project chests, 200/400/600m:** Three animated SVG chests open with a full-screen flash and shake while scrolling pauses, then unfold their project dossiers on the right side of the chest. The dossiers contain the Team 26 writeups, YouTube videos (loaded when opened), and the AND/OR/NOT/XOR breadboard simulator in the 200m record. Minimize a dossier to inspect its hovering mini-submarine, then click the open chest to reopen it.
- **800m twilight edge:** A final blue-water station sits above the 1km lock, with the pearl-revealing clam.
- **1km lock:** Enter the SITE 1101 code (`1101`) to release the chest, or strike the lock four times and break it open.
- **Career, 2,000–3,500m:** Career record chests glow and open after the matching depth is reached.
- **Abyss Lab, 4,200m:** Activate a pointer-following sonar spotlight and log stylized marine-life discoveries.
- **Live HUD:** An OFF-by-default submarine-link switch reveals scroll-interpolated depth in meters and kilometers, ocean-zone name, exponential ambient-light attenuation, and the 50-species counter. A crab-marked coin purse tracks locally saved rewards, with independent mute and volume controls in the header.

The home-page beach, ships, castles, clams, chests, and marine animals are original inline SVG/CSS illustrations. The profile portrait is the only photograph shown in that scene. Reduced-motion preferences are respected. Navigation uses relative in-page anchors, animated anchor drops, and smooth scrolling.

## Project structure

```text
.
├── index.html                 # Single-page shore-to-abyss portfolio
├── about.html                 # Companion profile and career expedition
├── projects.html              # Team 26 project archive and gate simulator
├── blog.html                  # Filterable captain's log
├── css/
│   ├── base.css               # Typography, tokens, HUD, navigation, responsive rules
│   ├── beach-and-ocean.css    # Beach erosion, depth lighting, creatures, chests and clams
│   ├── style.css              # Companion-page layout and components
│   └── ocean-animations.css   # Companion-page animations
├── js/
│   ├── fish-catalog.js        # Fifty depth-assigned species, rarity data and facts
│   ├── sound-engine.js        # Procedural Web Audio ambience and synthesized SFX
│   ├── ocean-engine.js        # Depth/light tracking, fish spawner and sonar tracers
│   ├── interactions.js        # Anchor navigation, rarity effects, lock, chests and sonar
│   ├── main.js                # Companion-page navigation, footer and modals
│   ├── about-expedition.js    # Companion career unlocks, filters and quiz
│   ├── projects-engine.js     # Companion AND/OR gate simulator
│   └── blog-engine.js         # Companion blog filters and article dialogs
└── assets/
    ├── profile.jpg            # Profile portrait used in the shore illustration
    ├── open-water.jpg         # Companion-page ocean-surface image
    └── *.jpg                  # Locally stored companion-page marine images
```

## Run locally

Open `index.html` in a modern browser, or serve this folder with any static-file server. The page works on GitHub Pages without a build step. Google Fonts load from Google Fonts; system fallbacks are defined if those fonts are unavailable.

## Publish with GitHub Pages

1. Push the repository to GitHub.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the `main` branch and `/ (root)`, then save.
5. After GitHub Pages finishes publishing, use the URL shown in the Pages settings.

Keep the HTML files, `css/`, `js/`, and `assets/` at the repository root so the relative links continue to work. The site contains no raw email address or phone number; contact routes are limited to LinkedIn and GitHub.

## Personalization

Update the single-page expedition content in `index.html`. Depth stops, ambient-light falloff, spawning, and discoveries are handled by `js/ocean-engine.js`; the 50 species, region assignments, rarity ranks, rewards, and trivia live in `js/fish-catalog.js`. Procedural ambience and sound effects are in `js/sound-engine.js`. Lock, gate, chest, clam, anchor, rarity effects, splash particles, and sonar visuals are in `js/interactions.js`. The shore and ocean visual system is in `css/beach-and-ocean.css`, with shared typography, HUD, navigation, audio controls, and responsive rules in `css/base.css`. The companion pages keep their own shared engine and styles.

## Image credits

The site stores these Commons images locally in `assets/`; the pages do not load species or surface photographs from third-party servers at runtime.

| Asset | Credit | License and source |
|---|---|---|
| `clownfish.jpg` | Janderk, “Common clownfish” | [Public domain](https://commons.wikimedia.org/wiki/File:Common_clownfish.jpg) |
| `green-turtle.jpg` | Narrissa P. Spies, “Green Turtle Keaukaha” | [CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Green_Turtle_Keaukaha.jpg) |
| `manta-ray.jpg` | Daniel Sasse, “Giant oceanic manta ray” | [CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Giant_oceanic_manta_ray.jpg) |
| `anglerfish.jpg` | Jon Moore / NOAA Ocean Explorer, “Himantolophus sp.” | [Public domain](https://commons.wikimedia.org/wiki/File:Himantolophus_sp.jpg) |
| `atolla-jellyfish.jpg` | NOAA Ocean Explorer; image courtesy of Edith A. Widder, Operation Deep Scope | [CC BY-SA 2.0](https://commons.wikimedia.org/wiki/File:Atolla_wyvillei_(Operation_Deep_Scope_2004).jpg) |
| `open-water.jpg` | Alvesgaspar, “Porto Covo January 2020-17” | [CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Porto_Covo_January_2020-17.jpg) |

The Creative Commons images are credited and remain available under their respective licenses. The giant-squid illustration remains a custom in-page vector so the expedition does not mislabel a different squid species.
