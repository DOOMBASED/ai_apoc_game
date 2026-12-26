import type { api } from "./trpc";

export type Me = Awaited<ReturnType<typeof api.me.query>>;
export type Run = (task: () => Promise<unknown>) => Promise<void>;
export type Notify = (...lines: string[]) => void;

export interface LogLine { id: number; text: string }
