import { useState } from "react";
import { ACTIONS, gatherDurationMs, getLocation, getSkill, nameOf, npcsAt, ratesPerHour, descOf } from "../../shared/src/index";
import type { ActionDef } from "../../shared/src/index";
import ActivePanel from "./ActivePanel";
import HuntPanel from "./HuntPanel";
import ShopPanel from "./ShopPanel";
import StashNotice from "./StashNotice";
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
  const [openNpcId, setOpenNpcId] = useState<string | null>(null);
  const busy = me.active !== null;
  const actionsHere = Object.entries(ACTIONS).filter(([, a]) => a.locationId === me.locationId);
  const cleared = me.cleared.includes(me.locationId);
  const bossId = getLocation(me.locationId)?.bossId;
  const start = (actionId: string) => async () => notify(...reportLines((await api.startAction.mutate({ actionId })).report), descOf("actions", actionId));
  const rest = async () => {
    const result = await api.rest.mutate();
    notify(...reportLines(result.report), "You find a quiet corner and lie down.");
  };

  const travelling = me.active?.actionId === "travel";

  return (
    <>
      {openNpcId !== null && !travelling ? (
        <>
          <ActivePanel me={me} serverNow={serverNow} run={run} notify={notify} />
          <ShopPanel me={me} npcId={openNpcId} run={run} notify={notify} onLeave={() => setOpenNpcId(null)} />
        </>
      ) : (
        <>
          <ActivePanel me={me} serverNow={serverNow} run={run} notify={notify} />
          <StashNotice me={me} serverNow={serverNow} run={run} notify={notify} />
          {!travelling && (
            <>
              <h3>Actions</h3>
              {!cleared && bossId && (
                <p>{nameOf("enemies", bossId)} guards this place. Defeat it to work here.</p>
              )}
              {actionsHere.map(([id, def]) => (
                <div key={id}>
                  <button disabled={busy || !cleared} onClick={() => void run(start(id))}>{nameOf("actions", id)}</button>
                  <span className="rate">{rateText(def, me)}</span>
                  {def.inputs.length > 0 && (
                    <div className="level">
                      Needs: {def.inputs.map((input, idx) => {
                        const have = me.inventory.find(i => i.itemId === input.itemId)?.qty ?? 0;
                        return (
                          <span key={input.itemId}>
                            {idx > 0 && ", "}
                            <span style={have < input.qty ? { color: "var(--warn)" } : undefined}>
                              {nameOf("items", input.itemId)} {have}/{input.qty}
                            </span>
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
              {getLocation(me.locationId)?.type === "town" && me.hp < me.maxHp && (
                <div>
                  <button disabled={busy} onClick={() => void run(rest)}>Rest</button>
                </div>
              )}
            </>
          )}
          {!travelling && (
            <HuntPanel me={me} serverNow={serverNow} run={run} notify={notify} />
          )}
          {!travelling && npcsAt(me.locationId).length > 0 && (
            <>
              <h3>People</h3>
              {npcsAt(me.locationId).map((npcId) => (
                <div key={npcId}>
                  <button disabled={travelling} onClick={() => setOpenNpcId(npcId)}>Talk to {nameOf("npcs", npcId)}</button>
                </div>
              ))}
            </>
          )}
        </>
      )}
    </>
  );
}
