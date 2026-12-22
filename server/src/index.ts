import cors from "@fastify/cors";
import Fastify from "fastify";
import { fastifyTRPCPlugin } from "@trpc/server/adapters/fastify";
import type { FastifyTRPCPluginOptions } from "@trpc/server/adapters/fastify";
import { appRouter, type AppRouter } from "./router";
import { createContext } from "./trpc";

async function main() {
  const server = Fastify({ logger: true });
  await server.register(cors, { origin: true });
  await server.register(fastifyTRPCPlugin, {
    prefix: "/trpc",
    trpcOptions: {
      router: appRouter,
      createContext,
      onError({ path, error }) {
        console.error(`tRPC error on ${path}:`, error);
      },
    },
  } satisfies FastifyTRPCPluginOptions<AppRouter>);
  const port = Number(process.env.PORT) || 2567;
  await server.listen({ port, host: "0.0.0.0" });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
