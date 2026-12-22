import { actionProcedures } from "./routers/actions";
import { characterProcedures } from "./routers/character";
import { router } from "./trpc";

export const appRouter = router({ ...characterProcedures, ...actionProcedures });

export type AppRouter = typeof appRouter;
