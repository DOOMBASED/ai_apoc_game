import { actionProcedures } from "./routers/actions";
import { characterProcedures } from "./routers/character";
import { combatProcedures } from "./routers/combat";
import { itemProcedures } from "./routers/items";
import { router } from "./trpc";

export const appRouter = router({ ...characterProcedures, ...actionProcedures, ...combatProcedures, ...itemProcedures });

export type AppRouter = typeof appRouter;
