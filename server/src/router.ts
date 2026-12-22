import { actionProcedures } from "./routers/actions";
import { characterProcedures } from "./routers/character";
import { combatProcedures } from "./routers/combat";
import { router } from "./trpc";

export const appRouter = router({ ...characterProcedures, ...actionProcedures, ...combatProcedures });

export type AppRouter = typeof appRouter;
