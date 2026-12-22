import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const url = process.env.DATABASE_URL ?? "postgres://rpg:rpg@localhost:5432/rpg";

export const pgClient = postgres(url);
export const db = drizzle({ client: pgClient, schema });

export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
