import { ACTIONS, gatherDurationMs, getLocation, getSkill, nameOf, ratesPerHour } from "../../shared/src/index";
import type { ActionDef } from "../../shared/src/index";
import ActivePanel from "./ActivePanel";
import FightPanel from "./FightPanel";
import MapPanel from "./MapPanel";
import { reportLines } from "./report";
import { api } from "./trpc";
import type { Me, Notify, Run } from "./types";

interface Props {
  me: Me;
  serverNow: number;
  run: Run;
  notify: Notify;
}

function rateText(def: ActionDef, me: Me): string {
  const attribute = getSkill(def.skill)?.attribute ?? "";
  const rates = ratesPerHour(def, gatherDurationMs(def.baseMs, me.attributes[attribute] ?? 10));
  return [`${rates.xp} xp/h`, ...rates.items.map((i) => `${i.qty} ${nameOf("items", i.itemId)}/h`)].join(", ");
}

export default function MainPanel({ me, serverNow, run, notify }: Props) {
  const busy = me.active !== null;
  const actionsHere = Object.entries(ACTIONS).filter(([, a]) => a.locationId === me.locationId);
  const routes = getLocation(me.locationId)?.links ?? [];
  const start = (actionId: string) => async () => notify(...reportLines((await api.startAction.mutate({ actionId })).report));
  const travel = (toLocationId: string) => async () => notify(...reportLines((await api.travel.mutate({ toLocationId })).report));
  const rest = async () => {
    const result = await api.rest.mutate();
    notify(...reportLines(result.report));
  };

  if (me.fight) return <FightPanel me={me} fight={me.fight} run={run} notify={notify} />;

  return (
    <>
      <ActivePanel me={me} serverNow={serverNow} run={run} notify={notify} />
      <MapPanel me={me} serverNow={serverNow} />
      <h3>Actions</h3>
      {actionsHere.map(([id, def]) => (
        <div key={id}>
          <button disabled={busy} onClick={() => void run(start(id))}>{nameOf("actions", id)}</button>
          <span className="rate">{rateText(def, me)}</span>
        </div>
      ))}
      {getLocation(me.locationId)?.type === "town" && me.hp < me.maxHp && (
        <div>
          <button disabled={busy} onClick={() => void run(rest)}>Rest</button>
        </div>
      )}
      <h3>Travel</h3>
      {routes.map((link) => (
        <button key={link.to} disabled={busy} onClick={() => void run(travel(link.to))}>
          Travel to {nameOf("locations", link.to)}
        </button>
      ))}
    </>
  );
}
