# Web RPG

Persistent browser game: React client (client/), Fastify + tRPC server (server/), PostgreSQL, game data and rules (shared/).

## Run
- Database: sudo systemctl start postgresql
- Server: cd server && npm run dev (port 2567)
- Client: cd client && npm run dev (http://localhost:5173)
- Phone on the home network: npm run dev -- --host in client/
- Travel encounters: start the server with ENCOUNTER_SCALE=0 to turn them off, or ENCOUNTER_SCALE=10 to make them almost certain

## Play
- Gathering and crafting repeat until Stop, until materials run out, or for one hour after the player leaves.
- Palette, scanlines, typed text and reduced motion are under Settings.

## Content
- Add or change game data in shared/src/content/. Names are in shared/src/text.ts and setting words in shared/src/theme.ts.
- After any content change: cd shared && npm test && npm run typecheck

## Database
- After changing server/src/db/schema.ts: cd server && npm run db:generate && npm run db:migrate

## Test
- Rules and content: cd shared && npm test
- Server: cd server && npm test && npm run typecheck && npm run lint
- Client: cd client && npm run build && npm run lint
- Browser: cd client && npm run e2e

## Plans
- See docs/roadmap.md for features that are planned but not built.
