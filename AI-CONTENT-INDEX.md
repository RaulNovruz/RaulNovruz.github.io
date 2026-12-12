# AI-authored on-page copy inventory

This inventory records original copy used on the ocean-descent home page, including its dynamic status messages and field-guide entries. Locations point to the source file and the relevant HTML section, element, function, or catalog record ID.

**Scope and exclusions:** This is an inventory of page copy, not a list of factual sources. Exact project descriptions, project titles and metadata supplied in the user's prompts are omitted. Personal profile, education, employment, and career-record copy based on the user's own materials is also omitted rather than attributed to the assistant. Short technical labels (for example, `AND`, `ON`, `DEPTH`, and numeric values) are not individually catalogued unless they form part of a phrase. Entries whose current wording was supplied by the user are excluded from the numbered AI-authored list. Verify factual claims before publication.

## Page and shore

1. “Explore Raul Novruz's engineering, projects, and experience in a continuous ocean descent.” — `index.html`, meta description.
2. “Raul Novruz — Ocean Descent” — `index.html`, document title.
3. “A CONTINUOUS EXPEDITION · BAKU, AZERBAIJAN” — `index.html`, `.shore-kicker`.
4. “A portfolio written in sand, carried into the deep.” — `index.html`, `.shore-subtitle`.
5. “THE BEACON TOWER” — `index.html`, `.profile-castle .castle-caption`.
6. “A CAREER BUILT ACROSS SYSTEMS · PEOPLE · OPERATIONS” — `index.html`, `.intro-castle .castle-caption`.
7. “DESCEND BELOW THE SURFACE” — `index.html`, `.scroll-cue`.
8. “Raul Novruz, return to shore” — `index.html`, brand link accessible name.
9. “Log shore crab. Shore crabs can regrow a lost claw during a later molt.” — `index.html`, each shore-crab button's accessible name; the species fact also appears in `js/ocean-engine.js`, shore-crab record.

## Depth stations and expedition prompts

10. “The blue still holds its color.” — `index.html`, `#sunlight-zone` heading.
11. “The shoreline and its first hundred meters stay clear. Reef life begins at the 120-meter boundary, where the 50-species expedition starts.” — `index.html`, `#sunlight-zone` description.
12. “The reef is full of signals.” — `index.html`, `#reef-region` heading.
13. “Meet the first reef species. Every discovery earns its rank's coin reward and adds its field record to the encyclopedia.” — `index.html`, `#reef-region` description.
14. “Ideas meet real hardware.” — `index.html`, `#projects` heading.
15. “First expedition record: the breadboard logic-gates project. Open the chest to watch the build, read my full field notes, and test all four gates.” — `index.html`, `#projects` description.
16. “INSPECT MINI-SUB” — `index.html`, each `.mini-sub-cta`.
17. “TEAM 26 · CIRCUIT DIVE”, “TEAM 26 · CLASSROOM DIVE”, and “TEAM 26 · ROBOTICS DIVE” — `index.html`, project mini-sub dossier headings. User-supplied role, component, audience, and hardware metadata below these headings is excluded.
18. “Follow the faint blue trails.” — `index.html`, `#twilight-region` heading.
19. “Light fades here, but movement does not. This habitat holds swift hunters, drifting jellies, and deep-diving visitors.” — `index.html`, `#twilight-region` description.
20. “Small steps. Big ideas.” — `index.html`, `#hour-of-code` heading.
21. “Our Hour of Code team brought programming to a local school. Open the field chest for the full lesson story and the classroom video.” — `index.html`, `#hour-of-code` description.
22. “Build. Test. Adapt.” — `index.html`, `#robotics-project` heading.
23. “The robotics expedition combined mechanical assembly with programming—and taught us to test hardware connections early.” — `index.html`, `#robotics-project` description.
24. “The sun is distant. The blue remains.” — `index.html`, `#logic-gate` heading.
25. “At the edge of the upper twilight, daylight is faint and filtered. The 1km lock waits below.” — `index.html`, `#logic-gate` description.
26. “Remote mini-sub available” and “Earn 1,000 coins to deploy a steerable sub.” — `index.html`, `#pilot-sub-upgrade`.
27. “The deep keeps its own records.” — `index.html`, `#lock` heading.
28. “The spanning chain holds at exactly one kilometer. Enter a team or course code, or strike the lock twice.” — `index.html`, `#lock` description.
29. “The chain releases with either valid code.” and “2 strikes available.” — `index.html`, `#lock-hint` and initial `#lock-message`.
30. “Open the lockbox” — `index.html`, locked chest button.
31. “Lock bypassed. The archive is open—keep descending.” — `index.html`, `#lock-reward`.
32. “Darkness has its own lights.” — `index.html`, `#midnight-zone` heading.
33. “Photophores, transparent bodies, and patient hunters shape life in the midnight zone.” — `index.html`, `#midnight-zone` description.
34. “Data that works under pressure.” — `index.html`, `#career` heading. The related personal employment details are intentionally excluded.
35. “Build, test, then integrate.” — `index.html`, `#career-practice` heading.
36. “Systems thinking” and “Break a problem into testable parts, verify assumptions, then bring the pieces together.” — `index.html`, `#career-practice` field-note card.
37. “Clear signals, strong teams.” — `index.html`, `#career-collaboration` heading.
38. “Communication under pressure” and “Listen carefully, keep instructions clear, and make the next step easy for the whole team.” — `index.html`, `#career-collaboration` field-note card.
39. “Calm decisions in busy rooms.” — `index.html`, `#career-operations` heading. Employment copy in this section is excluded as resource-derived.
40. “Pressure rises. Life persists.” — `index.html`, `#hadal-entry` heading.
41. “The trench begins at four thousand meters. Every sighting here belongs to the hadal field guide.” — `index.html`, `#hadal-entry` description.
42. “In the dark, look closer.” — `index.html`, `#abyss-lab` heading.
43. “Below the sunlight, small signals matter. Use the sonar spotlight to reveal a species and log it in your expedition record.” — `index.html`, `#abyss-lab` description.
44. “ACTIVATE HADAL SONAR SPOTLIGHT” — `index.html`, `#lab-sonar-button`.
45. “The surface is still within reach.” — `index.html`, `#deep-end` heading. The adjacent personal introduction is excluded as profile-derived copy.
46. “CONNECT ON LINKEDIN ↗”, “OPEN THE GITHUB REPOSITORY ↗”, and “RETURN TO SHORE ↑” — `index.html`, contact links.

## Shared interface and dynamic messages

47. “Ocean depth navigation”, “Open GitHub repository”, “Ocean sound controls”, “Mute ocean audio”, “Show volume control”, “Ocean audio volume”, “Live ocean depth and sonar status”, and “Turn submarine link on” — `index.html`, accessible names and controls in the page header and HUD.
48. “SUBMARINE LINK”, “DISCOVERY WALLET”, “SPECIES ENCYCLOPEDIA”, “AMBIENT LIGHT”, and “REMOTE PILOT” — `index.html`, HUD labels and deployed-sub label.
49. “MINI-SUB PILOT”, “W/S ascend or descend · A/D steer”, “SURFACE CONTROLS”, “Ascend”, “Steer left”, “Descend”, and “Steer right” — `index.html`, mini-sub controls.
50. “Close marine biology field card” — `index.html`, marine fact-card accessible name. The card title itself was prescribed by the user and is excluded.
51. “INTERACTIVE BREADBOARD”, “Four gates. Two inputs. One LED.”, “Choose a logic gate”, “Toggle breadboard push-button inputs”, “LED output off”, “OUTPUT: OFF · AND GATE”, and “Live truth table · highlighted row matches the push buttons” — `index.html`, project simulator.
52. “Watch the project video directly” — `index.html`, each project panel's fallback link.
53. “BUY MINI-SUB · 1,000 COINS”, “DEPLOY MINI-SUB · OWNED”, and “MINI-SUB DEPLOYED” — `js/interactions.js`, `updatePilotUpgrade()`.
54. “Remote controls active. Use W/S to dive or ascend and A/D to steer.”, “Mini-sub owned. Deploy it here for free whenever you are ready.”, and “Salvage funds secured. Purchase the remote mini-sub for 1,000 coins.” — `js/interactions.js`, `updatePilotUpgrade()`.
55. “Earn {amount} more coins to unlock the 1,000-coin mini-sub.” — `js/interactions.js`, `updatePilotUpgrade()`.
56. “Not enough coins yet. Discover more marine species to earn coins.” — `js/interactions.js`, mini-sub purchase status.
57. “Reopen the {depth} meter project field card”, “Career record at {depth} meters unlocked”, “Treasure chest opened, archive unlocked”, “RELICS SECURED · RECORD UNLOCKED”, “DEPTH REACHED · CHEST RESONATING”, and “DESCEND TO UNLOCK” — `js/interactions.js` and `index.html`, chest and career unlock statuses/accessibility names.
58. “The kilometer chain has shattered. Descent unlocked.” — `js/interactions.js`, successful lock breach toast.
59. “Strike one. The lock overheats and fractures; one strike remains.” and “Second strike. The lock and full-width chain shatter; descent is unlocked.” — `js/interactions.js`, lock strike messages.
60. “Correct code. The shackle releases and the chain parts.” — `js/interactions.js`, correct-code breach message.
61. “The lockbox is sealed. Enter code 26 or 1101, or strike twice.” — `js/interactions.js`, locked-chest toast.
62. “Pearl revealed” and “A pearl from the shelf.” — `js/interactions.js`, clam interaction.
63. `OUTPUT: {ON|OFF} · {gate} GATE` — `js/interactions.js`, live breadboard output status.
64. `+{amount} COINS`, “{amount} coins added to your ocean wallet”, and “Already logged · no duplicate coin reward” — `js/ocean-engine.js`, reward and fact-card copy.
65. `Depth region · {region name} · {depth range}` — `js/ocean-engine.js`, marine fact-card range.
66. “No marine contacts in this transition band. Hold position near a habitat.”, “No sonar receiver is available in this region.”, and “Sonar contact · Region {number} · {count} specimens marked.” — `js/ocean-engine.js`, sonar status messages.
67. “{species} is already in your field log.” and “Logged {species}. +{amount} coins. {fact}” — `js/ocean-engine.js`, discovery status messages.

## Marine field-guide entries

Each numbered item quotes the current display name and fact from `js/fish-catalog.js`, `records[]`; the location suffix is the catalog record ID. Item numbers retain their original inventory positions so they can be matched to the catalog order.

68. “Clownfish” — “Symbiotic anemone dweller immune to stinging tentacles.” (`clownfish`)
69. “Blue Tang” — “Uses sharp caudal tail spines to deter reef predators.” (`blue-tang`)
70. “Yellowtail Damselfish” — “Fiercely territorial reef gardener that farms algae.” (`yellowtail-damselfish`)
Entries 71–103 (catalog IDs `parrotfish` through `gulper-eel`) are omitted here because the replacement wording was supplied by the user. The supplied Black Dragonfish sentence was incomplete, so its existing fact remains unchanged and is still listed below.
104. “Black Dragonfish” — “Emits invisible infrared light beneath its eyes to hunt unseen.” (`black-dragonfish`)
105. “Frilled Shark” — “Eel-bodied ancient shark lined with 300 trident-shaped teeth.” (`frilled-shark`)
106. “Bioluminescent Phantom Angler” — “Dangles a symbiotic bacterial lantern to lure prey in absolute darkness.” (`phantom-angler`)
107. “Raullion Pearl-Eater Leviathan” — “Mythic guardian of the giant clams, trailing shimmering spectrum waves.” (`pearl-eater-leviathan`)
108. “Hadal Amphipod” — “Survives crushing 500-atmosphere trench pressure with specialized cell membranes.” (`hadal-amphipod`)
109. “Trench Cusk Eel” — “Roams barren trench slopes scavenging organic falls.” (`trench-cusk-eel`)
110. “Mariana Snailfish” — “Gelatinous, scaleless survivor thriving below 4,500 meters.” (`mariana-snailfish`)
111. “Neon Comb Jelly” — “Rows of microscopic cilia diffract light into pulsing neon waves.” (`neon-comb-jelly`)
112. “Abyssal Sea Pig” — “Uses hydraulic tube legs to walk across the deepest ocean mud.” (`abyssal-sea-pig`)
113. “Common Fangtooth” — “Has the largest teeth relative to body size of any known fish.” (`common-fangtooth`)
114. “Megamouth Shark” — “Rare deep-water filter shark with luminous lips that attract plankton.” (`megamouth-shark`)
115. “Hydrothermal Scale Worm” — “Thrives beside superheated mineral vents on the trench floor.” (`hydrothermal-scale-worm`)
116. “Emperor Magma-Vent Dragonfish” — “Gold-plated trench apex predator bathed in volcanic vent glow.” (`magma-vent-dragonfish`)
117. “The Infinite Raullion” — “Ultimate sovereign of the 5,000m Hadal floor, radiating a full-spectrum aura.” (`infinite-raullion`)
118. “Shore Crab” — “Shore crabs can regrow a lost claw during a later molt.” — `js/ocean-engine.js`, shore-crab record.

## Additional generated labels and accessibility copy

119. “Raul's profile sandcastle”, “Introduction sandcastle”, and “Illustrated portrait fallback” — `index.html`, shore-castle accessible names and profile fallback.
120. “Light fades progressively between 100 and 800 meters”, “100M · SUNLIT”, and “800M · DIM BLUE” — `index.html`, sunlight depth ruler.
121. “Three illustrated species from the sunlit reef”, “Illustrated sunlit reef species”, “Three illustrated upper-twilight species”, and “Illustrated upper-twilight species” — `index.html`, creature-bay accessible names.
122. “Three illustrated midnight-zone species”, “Illustrated abyssal-plain species”, “Three illustrated hadal-trench species”, “Illustrated hadal-trench species”, and “Illustrated hadal-trench species near the end of the descent” — `index.html`, creature-bay accessible names.
123. “Unlock the 200 meter logic gates project chest”, “Unlock the 400 meter Hour of Code project chest”, and “Unlock the 600 meter LEGO Mindstorms robotics project chest” — `index.html`, project-chest accessible names. The project names themselves come from the user's project materials.
124. “Inspect the 200 meter brass mini-submarine”, “Inspect the 400 meter brass mini-submarine”, “Inspect the 600 meter brass mini-submarine”, and “Illustrated brass mini-submarine” — `index.html`, mini-sub controls and SVG accessible names.
125. “Open the clam to reveal a pearl”, “Tap the clam”, “Open the locked treasure chest”, and “Locked iron mechanism” — `index.html`, clam and lock controls.
126. “Career pearl, unlocks at 2000 meters”, “Engineering field note pearl, unlocks at 2500 meters”, “Collaboration field note pearl, unlocks at 3000 meters”, and “Operations career pearl, unlocks at 3500 meters” — `index.html`, career-pearl accessible names.
127. “FIELD NOTE · ENGINEERING PRACTICE”, “FIELD NOTE · COLLABORATION”, “PEARL AT 2000M”, “PEARL AT 2500M”, “PEARL AT 3000M”, and “PEARL AT 3500M” — `index.html`, career-record cards.
128. “MINIMIZE”, “Choose a logic gate”, “Toggle breadboard push-button inputs”, “LED”, “A”, “B”, and “OUTPUT” — `index.html`, project-panel and breadboard controls. Gate names and switch-state values are functional labels.
129. “TEAM OR COURSE CODE”, “UNLATCH”, “STRIKE LOCK · 2 REMAIN”, “STRIKE LOCK · 1 REMAINS”, and “LOCK SHATTERED” — `index.html` and `js/interactions.js`, lock form and strike control.
130. “SOUND ON”, “SOUND OFF”, “Unmute ocean audio”, and “Web Audio is not supported in this browser” — `index.html` and `js/sound-engine.js`, audio control and fallback status.
131. “Region 1 · Sunlit Reef & Epipelagic Shallows”, “Region 2 · Upper Twilight & Coral Drop-Off”, “Region 3 · Bathypelagic Midnight Zone”, “Region 4 · Abyssal Plains”, and “Region 5 · Hadal Trench” — `js/fish-catalog.js`, generated region names used in discovery cards.
132. “Common”, “Uncommon”, “Rare”, “Epic”, “Mythic”, “Legendary”, and “Raullion” — `js/fish-catalog.js`, visible discovery rarity names.
133. “Epipelagic · Sunlight”, “Mesopelagic · Twilight”, “Bathypelagic · Midnight”, and “Abyssopelagic · Abyss” — `js/ocean-engine.js`, live depth HUD zone labels.
134. “ARCHIVE OPEN” — `js/interactions.js`, chest caption after the archive is unlocked.
135. “SALVAGE BUOY · 1,000 COINS” — `index.html`, salvage buoy price tag.
136. `Discover {species}, {rarity} rank. {fact}.` — `js/ocean-engine.js`, dynamically generated marine-creature accessible name.
137. “Turn submarine link off” — `js/interactions.js`, accessible name applied when the HUD switch is on.
138. `LED output {on|off}` — `js/interactions.js`, live simulator LED accessible name.
139. `{number} of 2 strikes` — `js/interactions.js`, lock strike counter accessible name.

## Not included as AI-authored

- The user's supplied autobiographical introduction, project titles/descriptions/video URLs, Team 26 role and component metadata, and the lock hint/code concept.
- The user's replacement descriptions for Parrotfish through Gulper Pelican Eel in `js/fish-catalog.js`.
- Exact prompt-specified phrases such as “Marine Biology Field Card” and “Sonar Ping”, along with the requested page/section names, are treated as user-provided rather than assistant-authored.
- Personal education, employment, and career-record details originating from the user's portfolio materials.
- Common technical labels and control-state values such as gate names, `ON`/`OFF`, coin totals, and depth readouts.
