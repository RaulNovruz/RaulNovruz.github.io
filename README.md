# Raul Novruz — Ocean Descent Portfolio

A multi-page personal portfolio and blog designed as an interactive descent through the ocean. Built with semantic HTML5, CSS3, and browser-native JavaScript; there are no framework or runtime dependencies.

## Experience

- **Home:** An introduction at the ocean surface, with a depth explorer, animated marine life, and a sonar-discovery game.
- **About:** A personal profile and interactive career/education expedition, with depth-locked stations, skill filters, language controls, and a background quiz.
- **Projects:** Three Team 26 research stations with YouTube embeds, skill badges, and an interactive AND/OR breadboard gate simulator.
- **Blog:** Filterable underwater logbooks with readable article dialogs.
- **Shared simulator:** A live depth/zone/pressure HUD, anchor-drop navigation, motion-aware ocean visuals, and marine biology field cards.

Visitors can scroll from the sunlit epipelagic zone through twilight and midnight waters into the abyss. Click a creature to read its real-world depth range and a science fact; each species is counted once in the HUD. Sonar reveals an additional collectible species, which can be logged from its field card.

## Project structure

```text
.
├── index.html                 # Home and interactive depth explorer
├── about.html                 # About and expedition timeline
├── projects.html              # Team 26 project stations and gate simulator
├── blog.html                  # Filterable captain's log
├── css/
│   ├── style.css              # Layout, components, responsive styles
│   └── ocean-animations.css   # Waves, creatures, sonar and anchor motion
├── js/
│   ├── main.js                # Shared navigation, footer and modal behavior
│   ├── ocean-engine.js        # Depth HUD, species, sonar and field cards
│   ├── about-expedition.js    # Career station unlocks, skill filters and quiz
│   ├── projects-engine.js     # Interactive AND/OR gate simulator
│   └── blog-engine.js         # Category filters and article dialogs
└── assets/
    └── profile.jpg            # Profile image
```

## Run locally

Open `index.html` in a modern browser, or serve this folder with any static-file server. All page links are relative, and no build step is required.

## Publish with GitHub Pages

1. Push the repository to GitHub.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the `main` branch and `/ (root)`, then save.
5. After GitHub Pages finishes publishing, use the URL shown in the Pages settings.

Keep the four HTML files, `css/`, `js/`, and `assets/` at the repository root so the relative links continue to work. The site contains no raw email address or phone number; contact routes are limited to LinkedIn and GitHub.

## Personalization

Update the page copy, career timeline, project entries, or blog posts directly in the corresponding HTML file. Change the marine species and their depth facts in `js/ocean-engine.js`; edit the skill filters or background quiz in `js/about-expedition.js`; tune the gate simulator in `js/projects-engine.js` and blog filters in `js/blog-engine.js`. Shared palette, layout, and component styles live in `css/style.css`; animation timing and keyframes live in `css/ocean-animations.css`.
