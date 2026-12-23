# Web RPG notes

Prompts name the sections to read. Read only those.

## Where things live
- shared/src: types.ts (all shared types), content/*.ts (registries), text.ts (names), theme.ts (setting words and boot lines), start.ts, lookup.ts, validate.ts, xp.ts, attributes.ts, timing.ts, requirements.ts, world.ts (routes), trip.ts (planTrip), choices.ts (resolveChoice), idle.ts (planCycles, IdleReport, ratesPerHour), combat.ts (stat formulas, loot, regen), combat-config.ts (all tuning constants).
- server/src: trpc.ts (context, authedProcedure), router.ts (merges the routers), routers/character.ts (createCharacter, me), routers/actions.ts (startAction, travel, stopAction, resolveEncounter and the helpers begin, settled, lockActive), routers/combat.ts (attack, flee, eat), game/idle.ts (settleIdle), game/travel.ts (finishLeg, arrive), game/grants.ts (addXp, addItem, takeItem, inventoryMap, skillXp, skillLevel), game/fightstate.ts (loadFight, saveFight), game/settle.ts (settleWin, settleLoss, settleFlee), db/schema.ts (tables), db/client.ts.
- client/src: App.tsx, useGame.ts (player, log, server clock, reload), GamePanel.tsx (layout), TopBar.tsx, MainPanel.tsx (actions, travel), ActivePanel.tsx, LogPanel.tsx, StatsPanel.tsx, SettingsPanel.tsx, settings.ts, report.ts (log lines), useTabTitle.ts, Bar.tsx, BootScreen.tsx, theme.css, trpc.ts, types.ts (Me, Run, Notify), CreateCharacter.tsx. Browser test: client/e2e/start.spec.ts.

## Idle loop
- settleIdle(tx, playerId, now) locks the player row, grants finished cycles, finishes a travel leg, sets players.lastSeenAt and returns an IdleReport.
- Every procedure that reads or changes what a player is doing settles first: me calls settleIdle, and the mutations in routers/actions.ts call settled(tx, playerId), which also re-reads the player. Never use ctx.player.locationId after settling, because the trip may just have ended.
- A running action is one active_actions row; startedAt and endsAt are its current cycle. Inputs are taken when a cycle starts. Stop gives them back.
- The offline limit is MAX_CATCHUP_MS from lastSeenAt. Stop reasons are materials, cap and stopped.
- The server reports each event once, so the client logs the report from every response that has one.

## Server
- Server tests (Vitest) cover plain functions and the auth guard, and need no database. Put decisions in plain functions, for example in src/game/, and keep code that touches the database thin.
- Fastify 5 with tRPC 11. Mount tRPC with fastifyTRPCPlugin and prefix /trpc. Use satisfies FastifyTRPCPluginOptions<AppRouter> on the options.
- Procedures are grouped in server/src/routers/*.ts as plain objects and merged in router.ts with router({ ...a, ...b }). Export type AppRouter = typeof appRouter.
- Every procedure validates input with Zod. Use authedProcedure for anything that needs a player.
- Timers are stored as startedAt and endsAt (milliseconds since 1970). The server decides when one is finished; the client countdown is only a display.
- skillLevel(tx, playerId, skill) returns the level that formulas use. skillXp returns the raw xp.

## Database
- Drizzle with the postgres driver. Tables are in src/db/schema.ts. After a schema change run npm run db:generate then npm run db:migrate. Never edit generated SQL.
- Changes to items, gold or xp run inside db.transaction and use the helpers in src/game/grants.ts. Lock a row you read and then change with .for("update").
- Use a primary key or unique constraint to stop duplicates, with onConflictDoNothing().returning() and a check on the returned rows. Do not read first and insert after. onConflictDoNothing is a method on the insert, not an import.
- Numbers that grow without a cap (xp, quantities) use bigint with mode "number".
- active_actions.trip is null for everything except travel. Check it before use.

## Content (shared/src)
- Registries are in content/*.ts and use registry<Type>()({ ... }). Their ids are literal types, for example SkillId.
- Ids are internal and never change. Display names are only in text.ts; setting words are only in theme.ts.
- To add content: add the registry entry, add its entry in text.ts (the compiler requires it), run npm test (validate.test.ts finds broken references).
- Look up content by a string id with getAction, getItem, getLocation, getSkill, getEncounter, getTerrain, getEnemy or getLootTable. They return undefined for unknown ids. Never index a registry with a string.
- EncounterDef.enemyId is optional; only ambushes have it.
- Recipes are actions that have inputs. Travel uses the links in a location entry.
- shared/src holds pure functions and data only: no imports from server or client, no database, no Date.now(). Pass the time and random numbers in as arguments.

## Client
- Import the server type only: import type { AppRouter } from "../../server/src/router". Never import server code at runtime.
- Call the server with api.<procedure>.query() or .mutate(). Procedure names are flat, with no router name: api.travel.mutate(...), never api.actions.travel.
- Show names with nameOf(kind, id) and setting words from THEME. Never type a game name in a component.
- Compute the countdown from the server's endsAt and serverNow, not from the client clock alone.
- Log with notify(...lines). Turn a server report into lines with reportLines(report).
- Colors come from the variables in theme.css; do not type colors in components.
- React: function components, hooks at the top level, no useEffect for values that can be computed while rendering.

## Map and travel
- The map is rows of symbols in content/map.ts. Each symbol is a terrain in content/terrains.ts. A location has x and y cells on that grid.
- routeTerrains(from, to) lists the terrain of each cell on the straight line between two places; lineCells gives the cells themselves. planTrip turns the terrains into legs. All randomness is passed in as a rand function, so tests can fix it.
- The server plans a trip when it starts (routers/actions.ts) and stores it in active_actions.trip. The client only shows it. Encounters are resolved with finishLeg, which uses resolveChoice from shared/.
- New encounter: add it to content/encounters.ts, add an entry to text.ts encounters, add "encounterId:choiceId" text entries to choices (and ":fail" for choices with a check), and add it to a terrain table. validate.test.ts reports anything missing.
- ENCOUNTER_SCALE (server environment variable) multiplies every encounter chance. 0 turns encounters off and 10 makes them nearly certain.

## Combat
- HP lives in `players.hp`; the active fight is a `fights` row (enemyId, enemyHp). `loadFight` reads both tables, computes skill levels and attributes (resilience→maxHp/defence, might→power, perception→critChance, agility→fleeChance, strength→power, intellect→heal), and builds a FightInput. `saveFight` persists playerHp via saveHp and enemyHp to the fights row.
- `nextFight` takes a FightInput, an action type (attack/flee/eat), and a rolls object; it returns updated HP values and an outcome string (won/lost/fled). Can also return ongoing.
- `settleWin`: deletes the fight row, keeps current player HP, rolls loot from the enemy's table, awards XP to attack/strength/defence/health, and advances the trip. `settleFlee`: deletes the fight, keeps current HP, advances the trip with a FLEE_DELAY_MS penalty. `settleLoss`: deletes fight and active action, heals to 1 HP, teleports the player to START_LOCATION.
- Ambushes carry an enemyId in the encounter definition. When resolveEncounter triggers one, the server creates a fights row and the client enters combat. After a win or flee the trip continues; on loss the trip is aborted and the player returns to start.
- Stat formulas: maxHp = BASE_MAX_HP + HP_PER_LEVEL*(healthLevel-1) + HP_PER_RESILIENCE_MOD*attrMod(resilience); playerPower = attackLevel + strengthLevel + attrMod(might); playerDefence = defenceLevel + attrMod(resilience); enemyPower = attack + strength; critChance = CRIT_PER_PERCEPTION_MOD*attrMod(perception); fleeChance = FLEE_BASE + FLEE_PER_AGILITY_MOD*attrMod(agility).
- combat-config.ts holds every tuning constant. REST_MS_PER_HP (10 s/HP) and REGEN_MS_PER_HP (120 s/HP) govern resting and regeneration.
