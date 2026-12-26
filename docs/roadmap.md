# Roadmap (steps marked Built are done; the rest are planned)

Steps are in build order, and each is built as its own task. Read only the step the current task names. Content for a feature is added to the registries in shared/src/content/ with names in text.ts.

## Build order
0. Interface and idle loop. Built. See "Idle loop" in api-notes.md.
1. Combat. Built. See "Combat" in api-notes.md. Turn-based fights using ENEMIES and LOOT_TABLES; four combat skills; hp stored on the player; eating food and consumables mid-fight; fleeing can fail, in which case the enemy gets a free hit, and a successful flee costs a delay. Attributes matter in combat: Might raises power, Resilience raises max hp and defence, Agility raises the flee chance, Intellect raises how much food and consumables heal, Perception gives a critical-hit chance, and Tech raises the attack of worn items. Win xp: Attack and Strength each get the enemy's hp, and Defence and Health each get half of it, rounded up. Every combat procedure settles first, and a fight never repeats on its own. A trip that reaches an ambush encounter starts a fight against its enemy and waits until the fight ends. Rules are shared pure functions with tests; the server applies results in a transaction. A lost fight returns the player to the start location with 1 hp and drops items (see step 2). HP recovery comes as two separate options: resting in a town (10 seconds per missing hp) and slow regeneration over time (1 hp per 2 minutes).
2. Equipment. Built, except saved loadouts. See "Equipment" in api-notes.md. Three slots from item type: weapon, body and gadget. Worn items add attack and defence in fights, and each Tech modifier point changes the attack from gear by 10%. Death rule: a defeated player drops everything carried and worn, except tools, at the end of the trip that is not the start location, and has 30 minutes to pick it up there. Credits are never dropped. Still to build: saved loadouts, which store a set of worn items to equip in one go.
3. Currency, shops and NPCs. Built. See "Credits and shops" in api-notes.md. Credits balance, NPC buy and sell prices from item value.
4. Quests and achievements. Built. See "Quests and achievements" and "Fights and places" in api-notes.md. NPCs give story and daily quests, places have enemies to fight, and Substation Nine is opened by a quest and guarded by a boss. One event system: the server records events (action completed, enemy defeated, item crafted, location reached). Quest steps and achievements are data with a condition on those events and a reward. Quests advance from work the player is already doing, including while away, so settleIdle records its cycles as events.
5. Houses and stations. Add quests and achievements for building. The Constructing skill, a per-town storage table that is safe from death drops, and crafting stations (workbench, lab, hydroponics bay) as a location or house feature.
6. Map image and click-to-travel. Built. See MapPanel.tsx. Draw the map as one image that matches the grid in content/map.ts, put it in client/public/assets/map.webp, and place a marker using the route cells and tripFraction. Only the client changes. Click-to-travel (clicking a connected place on the map) is a separate prompt after it and replaces the Travel buttons, which stay as a fallback when the image is missing.
7. Travel gadgets and more content. More places that quests unlock and bosses guard, each with its own work and items. Tracking gadgets and vehicles (motion tracker, rover, hovercraft) add to avoidChance and shorten trips: add an item bonus field and pass the total to planTrip. More terrains, encounters, one-time special encounters and NPC encounters are added as data.
8. Real accounts. Replace the temporary token login in server/src/trpc.ts with accounts: a password hash, sessions that expire, a login rate limit, and one account owning its players. Add screens to register and log in with a password, a Log out button, and a list to choose one of the account's characters. This replaces the character switcher (client/src/characters.ts and CharacterSwitch.tsx) and the sign-in link (takeTokenFromLink in characters.ts, called in main.tsx), which are only for testing. Remove both in this step, so that a link can no longer sign anyone in. Existing characters are moved into an account. Every feature below where players meet or trade needs this first.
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
- Augments and total level. Special upgrades the player picks while gaining levels. "Augments" is a display name only.
  - Total level is the sum of all skill levels. An untrained skill counts as level 1.
  - Every 5 total levels gained above the starting total give one point. The server works points out from xp and never stores them, so existing characters get theirs too. The starting total is the number of skills, not a fixed 14.
  - One point unlocks one augment for good. Up to 6 unlocked augments can be active at once. Swapping an active one is done in a town and costs credits.
  - Three branches: Gathering and Crafting, Combat, and Travel. Stronger augments also need a level in a related skill, for example Fabrication 10.
  - Effects should change play, not only numbers. Examples: a chance of double output, a chance to keep materials when crafting, keeping one worn item after a defeat, a better flee chance.
  - Augments are data in a content registry, with names in text.ts. Effects are shared pure functions with tests, and the server applies them. Only unlocked and active augments are stored.
- Faster work from skill levels. Each level above 1 in an action's skill shortens its gathering or crafting time by 1%. Add this to the attribute bonus and any speed augments, and keep the total time at or above 50% of the base time. The rates shown in the client must use the same formula. Balance this together with Augments.
- A storyline: a longer chain of quests across all NPCs and places.
- Weekly quests and more daily ones. Add bot checks (step 9) before raising daily rewards.
- Titles as achievement rewards.
- Enemy limits that all players share, instead of one limit per player.
- Quests for later features: factions, hacking and bounties.

## Assets (alongside any step)
- Images: client/public/assets/{items,enemies,locations,portraits}/<id>.webp. A test lists content ids with no image; the UI shows a placeholder meanwhile.
- Sound: Howler.js with a sound manager, a sound-on button (browsers block audio until a click), saved volume, and sounds for action complete, level up, bot-check alert and combat. Terminal key clicks and a stop beep fit the interface; sound stays off by default.
