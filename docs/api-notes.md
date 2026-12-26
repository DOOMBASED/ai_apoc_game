# Web RPG notes

Prompts name the sections to read. Read only those.

## Where things live
- shared/src: types.ts (all shared types), content/*.ts (registries), text.ts (names), theme.ts (setting words and boot lines), start.ts, lookup.ts, validate.ts, xp.ts, attributes.ts, timing.ts, requirements.ts, world.ts (routes), trip.ts (planTrip, tripProgress), choices.ts (resolveChoice), idle.ts (planCycles, IdleReport, ratesPerHour), combat.ts (stat formulas, damage, loot, rest and regeneration), combat-config.ts (every combat tuning number), equipment.ts (slotOf, gearBonus, droppedOnDeath, stashPlace), shop.ts (buyPrice, sellPrice, npcsAt), spawns.ts (spawnState), quests.ts (days, open quests, progress, achievements) and places.ts (isUnlocked, isCleared, isDiscovered).
- server/src: trpc.ts (context, authedProcedure), router.ts (merges the routers), routers/character.ts (createCharacter, me), routers/actions.ts (startAction, travel, stopAction, rest, resolveEncounter and the helpers begin, settled, lockActive), routers/combat.ts (startFight, attack, flee, eat), routers/items.ts (useItem), routers/equipment.ts (equip, unequip, recoverStash), routers/shop.ts (buyItem, sellItem), routers/quests.ts (acceptQuest, dropQuest, turnInQuest), game/progress.ts (recordEvents and the load functions), game/spawns.ts (takeSpawn), game/ready.ts (settleOutsideFight, settleInPlace), game/gear.ts (wornItems, takeOff), game/stash.ts (dropStash, collectStashes), game/idle.ts (settleIdle), game/travel.ts (finishLeg, arrive), game/grants.ts (addXp, addItem, takeItem, addCredits, takeCredits, giveReward, inventoryMap, skillXp, skillLevel), game/fight.ts (nextFight), game/fightstate.ts (loadFight, saveFight), game/settle.ts (settleWin, settleLoss, settleFlee), game/tripflow.ts (advanceTrip), game/hp.ts (currentHp, saveHp), db/schema.ts (tables), db/client.ts.
- client/src: App.tsx, useGame.ts (player, log, server clock, reload), GamePanel.tsx (layout), TopBar.tsx, MainPanel.tsx (actions, rest), MapPanel.tsx (map, travel), FightPanel.tsx (fight screen), ActivePanel.tsx, LogPanel.tsx, CharacterPanel.tsx (attributes, skills, inventory, Use button), SettingsPanel.tsx, settings.ts, characters.ts (characters remembered in this browser, and sign-in from a #token= link, for testing), CharacterSwitch.tsx, report.ts (log lines), useTabTitle.ts, Bar.tsx, BootScreen.tsx, theme.css (colors, shared styles), layout.css (screen grid), stats.css (skill and inventory grids), trpc.ts, types.ts (Me, Run, Notify), CreateCharacter.tsx, GearPanel.tsx (worn items, Equip button), StashNotice.tsx (dropped items), ShopPanel.tsx (an NPC's quests and trades, opened from MainPanel), NpcQuests.tsx, QuestLog.tsx (active quests, achievements) and HuntPanel.tsx (Fight buttons). Browser tests: client/e2e/start.spec.ts, client/e2e/shop.spec.ts and client/e2e/quest.spec.ts.

## Idle loop
- settleIdle(tx, playerId, now) locks the player row, grants finished cycles, finishes a travel leg or a rest, sets players.lastSeenAt and returns an IdleReport.
- Every procedure that reads or changes what a player is doing settles first: me calls settleIdle, and the mutations in routers/actions.ts call settled(tx, playerId), which also re-reads the player. Never use ctx.player.locationId after settling, because the trip may just have ended.
- A running action is one active_actions row; startedAt and endsAt are its current cycle. Inputs are taken when a cycle starts. Stop gives them back.
- The offline limit is MAX_CATCHUP_MS from lastSeenAt. Stop reasons are materials, cap and stopped.
- The server reports each event once, so the client logs the report from every response that has one.

## Server
- Server tests (Vitest) cover plain functions and the auth guard, and need no database. Put decisions in plain functions, for example in src/game/, and keep code that touches the database thin.
- Fastify 5 with tRPC 11. Mount tRPC with fastifyTRPCPlugin and prefix /trpc. Use satisfies FastifyTRPCPluginOptions<AppRouter> on the options.
- Procedures are grouped in server/src/routers/*.ts as plain objects and merged in router.ts with router({ ...a, ...b }). Export type AppRouter = typeof appRouter.
- Timers are stored as startedAt and endsAt (milliseconds since 1970). The server decides when one is finished; the client countdown is only a display.

## Database
- Drizzle with the postgres driver. Tables are in src/db/schema.ts.
- Changes to items, gold or xp run inside db.transaction and use the helpers in src/game/grants.ts. Lock a row you read and then change with .for("update").
- Use a primary key or unique constraint to stop duplicates, with onConflictDoNothing().returning() and a check on the returned rows. Do not read first and insert after. onConflictDoNothing is a method on the insert, not an import.
- Numbers that grow without a cap (xp, quantities) use bigint with mode "number".
- active_actions.trip is null for everything except travel. Check it before use.

## Content (shared/src)
- Registries are in content/*.ts and use registry<Type>()({ ... }). Their ids are literal types, for example SkillId.
- Display names are only in text.ts; setting words are only in theme.ts.
- To add content: add the registry entry, add its entry in text.ts (the compiler requires it), run npm test (validate.test.ts finds broken references).
- Look up content by a string id with getAction, getItem, getLocation, getSkill, getEncounter, getTerrain, getEnemy, getLootTable, getNpc or getQuest. They return undefined for unknown ids. Never index a registry with a string.
- EncounterDef.enemyId is optional; only ambushes have it.
- Recipes are actions that have inputs. Travel uses the links in a location entry.
- shared/src holds pure functions and data only: no imports from server or client, no database, no Date.now(). Pass the time and random numbers in as arguments.

## Client
- Call the server with api.<procedure>.query() or .mutate(). Procedure names are flat, with no router name: api.travel.mutate(...), never api.actions.travel.
- Compute the countdown from the server's endsAt and serverNow, not from the client clock alone.
- Log with notify(...lines). Turn a server report into lines with reportLines(report).
- Bar's label is for screen readers only. Show visible text separately.
- useGame reloads the player when a timer ends, and every 30 seconds while hp is regenerating.
- Colors come from the variables in theme.css; do not type colors in components.
- React: function components, hooks at the top level, no useEffect for values that can be computed while rendering.

## Map and travel
- The map is rows of symbols in content/map.ts. Each symbol is a terrain in content/terrains.ts. A location has x and y cells on that grid.
- routeTerrains(from, to) lists the terrain of each cell on the straight line between two places; lineCells gives the cells themselves. planTrip turns the terrains into legs. All randomness is passed in as a rand function, so tests can fix it.
- The server plans a trip when it starts (routers/actions.ts) and stores it in active_actions.trip. The client only shows it. Event encounters are resolved with resolveEncounter, which uses resolveChoice from shared/.
- New encounter: add it to content/encounters.ts, add an entry to text.ts encounters, add "encounterId:choiceId" text entries to choices (and ":fail" for choices with a check), and add it to a terrain table. validate.test.ts reports anything missing.
- ENCOUNTER_SCALE (server environment variable) multiplies every encounter chance. 0 turns encounters off and 10 makes them nearly certain.
- The map image and the icons are gray, and theme.css multiplies them with var(--fg). client/public/assets/map.webp has only terrain. Each place has an icon at client/public/assets/locations/<id>.webp, 2 by 2 cells with the place in the center.
- A place is discovered after a finished trip there (isDiscovered in places.ts, from the count "reach:<id>"). me returns discovered. Unlocked places that are not discovered show "?" and can still be traveled to.

## Combat
- The player's hp is players.hp. A fight is one fights row (enemyId, enemyHp), so a player has at most one.
- Start: startFight (routers/combat.ts) starts a fight at a place, without an active_actions row. begin (routers/actions.ts) refuses trips and actions during a fight. For ambushes, finishLeg (game/travel.ts) creates the fights row when a trip leg ends at an ambush, and the trip waits. resolveEncounter does not start fights; it rejects while one is open.
- Round: attack, eat and flee (routers/combat.ts) each settle, call loadFight, nextFight and saveFight, then a settle function if the fight ended.
- loadFight locks the fights row and builds the FightInput from skill levels and attributes. saveFight stores both hp values.
- nextFight(input, action, rolls) is a plain function with no database. It returns playerHp, enemyHp, crit and outcome: ongoing, won, lost or fled. The enemy hits back after an attack that does not kill it, after eating and after a failed flee.
- settleWin gives loot and xp. settleFlee adds FLEE_DELAY_MS to the next leg. Both keep the player's current hp and continue the trip with advanceTrip. settleLoss ends the trip and puts the player at START_LOCATION with 1 hp.
- Regeneration: 1 hp per REGEN_MS_PER_HP, but not during a fight. Outside a fight read hp with currentHp, never from players.hp, and write it with saveHp, which also restarts the clock.
- Rest: a town action with actionId "rest" that lasts REST_MS_PER_HP per missing hp, and sets hp to the maximum when it ends. stopAction ends it early and keeps the hp gained so far (restedHp). useGame.ts shows that hp during the rest.
- maxHp = BASE_MAX_HP + HP_PER_LEVEL * (health level - 1) + HP_PER_RESILIENCE_MOD * resilience modifier, at least MIN_MAX_HP.
- playerPower = attack level + strength level + might modifier, at least MIN_POWER. playerDefence = defence level + resilience modifier, at least 0. enemyPower = attack + strength.
- damage = floor(power * roll) - floor(defence / 2), at least 1, with a roll from 0.5 to 1.5. A critical hit multiplies the power by CRIT_MULTIPLIER.
- critChance comes from perception, fleeChance from agility and healAmount from intellect. Tech raises the attack of worn items.
- Every number is in shared/src/combat-config.ts. Import the constants from shared's index; combat.ts does not re-export them.

## Equipment
- A worn item is one equipment row (playerId, slot, itemId) and is not in the inventory. The slots are weapon, body and gadget; slotOf(itemId) gets the slot from the item type.
- equip, unequip and recoverStash are in routers/equipment.ts. They settle first and are refused in a fight.
- gearBonus(itemIds, tech) adds up attack and defence. Tech changes the attack total by TECH_ATTACK_PER_MOD per modifier point; defence is flat. loadFight adds the result to playerPower and playerDefence.
- settleLoss calls dropStash before it deletes the trip. Everything carried and worn, except tools, goes into a stashes row at stashPlace(from, to) for STASH_MS. Each defeat makes its own stash.
- collectStashes gives back every stash at the player's location. The items go to the inventory, not back into the slots. me returns only stashes that have not expired.

## Credits and shops
- The balance is players.credits. Change it only with addCredits and takeCredits. A defeat does not touch it.
- NPCs are in content/npcs.ts: locationId, sells (item ids) and buys (item types). Tools are never traded.
- buyPrice and sellPrice (shared/src/shop.ts) set every price from the item value, with BUY_RATE and SELL_RATE. The server and the client both use them. The client never sends a price.
- buyItem and sellItem (routers/shop.ts) call settleInPlace, check the place, take the payment or the items, then give the other side. They refuse by throwing, so the transaction undoes everything.
- shop.test.ts fails when a recipe can turn shop-bought materials into a profit. Run it after changing values, recipes or rates.
- New NPC: add it to content/npcs.ts and add its name to text.ts.

## Quests and achievements
- Quests are in content/quests.ts and achievements in content/achievements.ts, with names in text.ts. A new one needs no code when its goals use an existing kind.
- Goal kinds: make (items from actions), defeat, reach (finished trips) and bring (checked and taken when the quest is handed in). A goal without an id counts anything of that kind.
- recordEvents (game/progress.ts) adds to event_counts, moves active quests forward and awards achievements. settleIdle calls it for cycles and trips, settleWin for fights. A new kind of event needs a GameEvent kind, a call to recordEvents and a case in goalText.
- Quest rows are active, dropped or done. Dropping keeps the progress. Daily rows count only on their own day (dayKey, midnight Central). Use liveQuests before reading rows.
- Achievements earned are in report.achievements and in the attack response. Each pays once, because its row is the primary key.
## Fights and places
- A location lists its enemies in spawns. The spawns table stores what is left per player, and spawnState adds what has come back since. startFight uses one up.
- unlockQuest closes a place until that quest is done. bossId closes its actions and its other enemies until "defeat:<bossId>" is counted. The rules are in shared/src/places.ts.
- New place: add it to content/locations.ts on a free map cell, link it both ways, and add its text, actions, enemies and spawns. Add its icon too.

## Debugging
- When a value arrives empty or wrong, add temporary logs where it is set, sent and read, and report them before changing code. Remove the logs once the cause is fixed.
