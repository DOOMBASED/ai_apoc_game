# Ashfall Protocol

A persistent browser RPG set after the machines woke, played on a retro terminal screen. Gather scrap, craft gear, travel a hostile map and fight what lives there. Work repeats on its own, and continues for up to an hour after you close the page.

**Status:** in development. It runs on your own computer or home network and is not ready for the public internet (see [Security](#security)).

## What you can do

- **Create a character** from six backgrounds, or spend the attribute points yourself.
- **Gather and craft.** Work repeats until you stop it, run out of materials or reach the one-hour offline limit.
- **Travel** by clicking the map. The road has encounters and ambushes. Places get their icon once you have been there, and some open only after a quest.
- **Fight** in turns: attack, use an item or run. If you lose, you drop everything except tools and credits, and have 30 minutes to go back for it.
- **Wear gear** in three slots: weapon, body and gadget.
- **Trade and take quests** from the people you meet, with new daily quests at midnight Central time. Achievements pay rewards.
- **Read the log.** It is typed out line by line, faster and with more typos when things get tense.

Settings has three color palettes, scanlines, typed text, key sounds and reduced motion.

## Built with

| Folder | What it is |
| --- | --- |
| `client/` | React and Vite |
| `server/` | Fastify, tRPC and Drizzle, with PostgreSQL |
| `shared/` | Game data and rules, used by both |
| `docs/` | Code notes and the roadmap |

Everything is TypeScript. The server decides every result, and the client only sends requests and shows what comes back.

## Set up

You need Node.js 24 or newer, or 22.13 or newer in the 22 series, and PostgreSQL. The commands are for Debian and start in the project folder.

1. Install the packages:

   ```sh
   (cd shared && npm install)
   (cd server && npm install)
   (cd client && npm install)
   ```

2. Create the database user and the database. Replace `PASSWORD` with your own, using only letters and digits. Skip the first command if the `rpg` user already exists.

   ```sh
   sudo -u postgres psql -c "CREATE USER rpg WITH PASSWORD 'PASSWORD';"
   sudo -u postgres createdb ai_apoc_game -O rpg
   ```

3. Create `server/.env` with this line and the same password. Git ignores this file.

   ```text
   DATABASE_URL=postgres://rpg:PASSWORD@localhost:5432/ai_apoc_game
   ```

4. Create the tables:

   ```sh
   cd server
   set -a; . ./.env; set +a
   npm run db:migrate
   ```

## Run

**In VS Code:** run the task **Dev: server + client**. It loads `server/.env` for you.

**In a terminal:** start the server and the client in two terminals, both from the project folder.

```sh
cd server
set -a; . ./.env; set +a
npm run dev
```

```sh
cd client
npm run dev
```

Then open http://localhost:5173. The server uses port 2567.

**On a phone in the same network:** start the client with `npm run dev -- --host` and open the network address it shows. If the page stays empty, allow ports 5173 and 2567 in your firewall.

### Server settings

| Variable | Default | What it does |
| --- | --- | --- |
| `DATABASE_URL` | the local database `rpg` | Which database to use |
| `PORT` | `2567` | Server port. The client expects 2567. |
| `ENCOUNTER_SCALE` | `1` | Multiplies the chance of travel encounters: `0` turns them off, `10` makes them almost certain |

The server does not read `server/.env` by itself. Load it in every terminal that runs the server, `db:migrate` or the browser tests, or they use the default database.

## Test

Run these from the project folder:

```sh
(cd shared && npm test && npm run typecheck)
(cd server && npm test && npm run typecheck && npm run lint)
(cd client && npm run build && npm run lint)
```

The browser tests play the game in a real browser. They need the database and add test characters to it. Stop your own server first, because they start one with encounters off.

```sh
cd server
set -a; . ./.env; set +a
cd ../client
npx playwright install chromium   # only the first time
npm run e2e
```

## Change the game

- **Game data** (items, recipes, places, enemies, quests): `shared/src/content/`
- **Names and descriptions:** `shared/src/text.ts`
- **Title, currency and factions:** `shared/src/theme.ts`
- **Combat numbers:** `shared/src/combat-config.ts`
- **Map and place images:** `client/public/assets/`. They are gray, and the game colors them with the palette.

After changing game data, run the tests in `shared/`. They find missing names and broken references.

After changing `server/src/db/schema.ts`, load `server/.env` and run this in `server/`:

```sh
npm run db:generate && npm run db:migrate
```

## Security

- There are no accounts or passwords yet. Each character has a secret token saved in the browser, and anyone who has it can play that character.
- The character switcher and the sign-in links are for testing, and will be removed when real accounts are added.

## More

- [docs/roadmap.md](docs/roadmap.md): what is built and what is planned
- [docs/api-notes.md](docs/api-notes.md): how the code works
