import { actionProcedures } from "./routers/actions";
import { characterProcedures } from "./routers/character";
import { combatProcedures } from "./routers/combat";
import { equipmentProcedures } from "./routers/equipment";
import { itemProcedures } from "./routers/items";
import { router } from "./trpc";

export const appRouter = router({ ...characterProcedures, ...actionProcedures, ...combatProcedures, ...itemProcedures, ...equipmentProcedures });

export type AppRouter = typeof appRouter;
