import { nameOf } from "../../shared/src/index";
import { reportLines } from "./report";
import { api } from "./trpc";
import type { Me, Notify, Run } from "./types";

interface Props {
  me: Me;
  serverNow: number;
  run: Run;
  notify: Notify;
}

// Tells a defeated player where the dropped items are and how long they stay there.
export default function StashNotice({ me, serverNow, run, notify }: Props) {
  const open = me.stashes.filter((stash) => stash.expiresAt > serverNow);
  const travelling = me.active?.actionId === "travel";
  const here = !travelling && open.some((stash) => stash.locationId === me.locationId);
  const recover = async () => {
    const result = await api.recoverStash.mutate();
    const found = result.items.map((stack) => `${nameOf("items", stack.itemId)} x${stack.qty}`).join(", ");
    notify(...reportLines(result.report), `You pick up ${found}.`);
  };
  return (
    <>
      {open.map((stash) => (
        <div key={stash.id}>
          You dropped your things at {nameOf("locations", stash.locationId)} ({Math.ceil((stash.expiresAt - serverNow) / 60000)} min left).
        </div>
      ))}
      {here ? <button onClick={() => void run(recover)}>Pick up your things</button> : null}
    </>
  );
}
