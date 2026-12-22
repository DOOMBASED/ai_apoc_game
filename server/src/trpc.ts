import { initTRPC, TRPCError } from "@trpc/server";
import type { CreateFastifyContextOptions } from "@trpc/server/adapters/fastify";
import { eq } from "drizzle-orm";
import { db } from "./db/client";
import { players } from "./db/schema";

// Temporary login: the client sends the token it got from createCharacter().
// Replace this with real accounts before the game is public.
export async function createContext({ req }: CreateFastifyContextOptions) {
  const token = req.headers["x-player-token"];
  if (typeof token !== "string" || token === "") return { player: undefined };
  const [player] = await db.select().from(players).where(eq(players.token, token));
  return { player };
}

export type Context = Awaited<ReturnType<typeof createContext>>;

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;
export const authedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.player) throw new TRPCError({ code: "UNAUTHORIZED" });
  return next({ ctx: { player: ctx.player } });
});
