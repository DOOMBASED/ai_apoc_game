import { actionProcedures } from "./routers/actions";
import { characterProcedures } from "./routers/character";
import { combatProcedures } from "./routers/combat";
import { equipmentProcedures } from "./routers/equipment";
import { itemProcedures } from "./routers/items";
import { questProcedures } from "./routers/quests";
import { shopProcedures } from "./routers/shop";
import { router } from "./trpc";

export const appRouter = router({ ...characterProcedures, ...actionProcedures, ...combatProcedures, ...itemProcedures, ...equipmentProcedures, ...questProcedures, ...shopProcedures });

export type AppRouter = typeof appRouter;
