import { getLocation, nameOf, spawnState } from "../../shared/src/index";
import { reportLines } from "./report";
import { api } from "./trpc";
import type { Me, Notify, Run } from "./types";

interface Props {
  me: Me;
  serverNow: number;
  run: Run;
  notify: Notify;
}

export default function HuntPanel({ me, serverNow, run, notify }: Props) {
  const spawns = getLocation(me.locationId)?.spawns;
  const bossId = getLocation(me.locationId)?.bossId;
  const cleared = me.cleared.includes(me.locationId);
  if (!spawns || spawns.length === 0) return null;

  const busy = me.active !== null;

  const fight = (enemyId: string) => async () => {
    const result = await api.startFight.mutate({ enemyId });
    notify(...reportLines(result.report), "You close in on the " + nameOf("enemies", enemyId) + ".");
  };

  return (
    <>
      <h3>Enemies</h3>
      {spawns.filter((def) => cleared || def.enemyId === bossId).map((def) => {
        const row = me.spawns.find(
          (s) => s.locationId === me.locationId && s.enemyId === def.enemyId,
        );
        const state = spawnState(def, row, serverNow);
        const label = nameOf("enemies", def.enemyId);
        const disabled = state.left === 0 || busy;
        return (
          <div key={def.enemyId}>
            <button disabled={disabled} onClick={() => void run(fight(def.enemyId))}>
              Fight {label}
            </button>
            <span className="rate">
              {state.left} of {def.max}
              {state.nextMs !== null && `, next in ${Math.ceil(state.nextMs / 1000)}s`}
            </span>
          </div>
        );
      })}
    </>
  );
}
