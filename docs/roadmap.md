# Roadmap (steps marked Built are done; the rest are planned)

Steps are in build order, and each is built as its own task. Read only the step the current task names. Content for a feature is added to the registries in shared/src/content/ with names in text.ts.

## Build order
0. Interface and idle loop. Built. See "Idle loop" in api-notes.md.
1. Combat. Built. See "Combat" in api-notes.md. Turn-based fights using ENEMIES and LOOT_TABLES; four combat skills; hp stored on the player; eating food and consumables mid-fight; fleeing can fail, in which case the enemy gets a free hit, and a successful flee costs a delay. Attributes matter in combat: Might raises power, Resilience raises max hp and defence, Agility raises the flee chance, Intellect raises how much food and consumables heal, Perception gives a critical-hit chance, and Tech raises the attack of worn items. Win xp: Attack and Strength each get the enemy's hp, and Defence and Health each get half of it, rounded up. Every combat procedure settles first, and a fight never repeats on its own. A trip that reaches an ambush encounter starts a fight against its enemy and waits until the fight ends. Rules are shared pure functions with tests; the server applies results in a transaction. A lost fight returns the player to the start location with 1 hp and drops items (see step 2). HP recovery comes as two separate options: resting in a town (10 seconds per missing hp) and slow regeneration over time (1 hp per 2 minutes).
2. Equipment. Built, except saved loadouts. See "Equipment" in api-notes.md. Three slots from item type: weapon, body and gadget. Worn items add attack and defence in fights, and each Tech modifier point changes the attack from gear by 10%. Death rule: a defeated player drops everything carried and worn, except tools, at the end of the trip that is not the start location, and has 30 minutes to pick it up there. Currency, once it exists, is never dropped. Still to build: saved loadouts, which store a set of worn items to equip in one go.
3. Currency, shops and NPCs. Built. See "Credits and shops" in api-notes.md. Credits balance, NPC buy and sell prices from item value.
4. Quests and achievements. One event system: the server records events (action completed, enemy defeated, item crafted, location reached). Quest steps and achievements are data with a condition on those events and a reward. Quests advance from work the player is already doing, including while away, so settleIdle records its cycles as events.
5. Houses and stations. The Constructing skill, a per-town storage table that is safe from death drops, and crafting stations (workbench, lab, hydroponics bay) as a location or house feature.
6. Map image and click-to-travel. Built. See MapPanel.tsx. Draw the map as one image that matches the grid in content/map.ts, put it in client/public/assets/map.webp, and place a marker using the route cells and tripFraction. Only the client changes. Click-to-travel (clicking a connected place on the map) is a separate prompt after it and replaces the Travel buttons, which stay as a fallback when the image is missing.
7. Travel gadgets and more content. Tracking gadgets and vehicles (motion tracker, rover, hovercraft) add to avoidChance and shorten trips: add an item bonus field and pass the total to planTrip. More terrains, encounters, one-time special encounters and NPC encounters are added as data.
8. Real accounts. Replace the temporary token login in server/src/trpc.ts with accounts: a password hash, sessions that expire, a login rate limit, and one account owning its players. Every feature below where players meet or trade needs this first.
9. Bot checks. The server randomly flags a running action and issues a challenge; a flagged action stops repeating, and no more cycles count, until the server verifies the answer (the check belongs in settleIdle). Until this step exists, a character can repeat actions for as long as the page is open, and for the offline limit after it is closed. Flavor text comes from THEME.humanCheck. Build this before any player economy.
10. Chat, guilds and factions. Chat channels: global, location, faction and private. Use a WebSocket endpoint on the existing Fastify server (or tRPC subscriptions), authenticated like the rest of the API. The server sets the display name and timestamp; the client never does. Messages are length-limited and rate-limited, stored in a chat_messages table (keep the last N per channel), and shown as plain text only (never as HTML). Add mute, block and report from the start, a word filter, and a moderator flag on players. Chat requires someone to moderate it. Guilds and factions use Fame and Infamy counters; machine-aligned players train units to invade towns.
11. Markets. Player shops, auctions and a trading post. Escrow in a transaction; no item is ever in two places. Add a bounty board and crafting commissions.
12. Thieving and jail. Hacking skill; failing creates a jail timer scaled to item value (THEME.jail). Bounty-hunter style encounters for players with high Infamy.
13. Real-time PvP and co-op dungeons as a separate realtime/ package (Colyseus) that shares the database and shared/ rules. It asks the server for item and gold changes and never holds its own copy of inventories.
14. Monetization.
- Premium currency ledger: an append-only table with player, change, reason and a unique reference. A payment is credited at most once because the reference is unique.
- Payments through a merchant-of-record provider; the server credits only after the provider's confirmed webhook.
- Subscriptions: an entitlements table with an expiry date; PRODUCTS lists the plans.
- Cosmetics (portraits, titles) and convenience items (extra action slot, paid respec of attributes).
- Rewarded ads: grant only in-game items, with a daily cap per player; declining an ad never blocks play; no ads during timers or bot checks.
- Rules: no paid random rewards; premium currency never converts to gold or tradeable items; every price shows its real-money amount; paid features off by default for players under 18 until a parent consents. Have a lawyer review the final design.

## Extras (any time after step 4)
- Titles, a collection log (rare finds and pets), companions.
- Keyboard shortcuts: number keys start the listed actions, S stops, T opens travel.
- An action queue: one next action that starts when the current one stops.

## Assets (alongside any step)
- Images: client/public/assets/{items,enemies,locations,portraits}/<id>.webp. A test lists content ids with no image; the UI shows a placeholder meanwhile.
- Sound: Howler.js with a sound manager, a sound-on button (browsers block audio until a click), saved volume, and sounds for action complete, level up, bot-check alert and combat. Terminal key clicks and a stop beep fit the interface; sound stays off by default.
