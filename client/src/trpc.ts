import { createTRPCClient, httpBatchLink } from "@trpc/client";
import type { AppRouter } from "../../server/src/router";

// The server address comes from the page address, so it also works from a phone.
export const SERVER_URL = `${window.location.protocol}//${window.location.hostname}:2567`;

export const api = createTRPCClient<AppRouter>({
  links: [
    httpBatchLink({
      url: `${SERVER_URL}/trpc`,
      headers: () => ({ "x-player-token": localStorage.getItem("token") ?? "" }),
    }),
  ],
});
