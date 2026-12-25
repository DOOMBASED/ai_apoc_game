import { nameOf, getEnemy, getItem, START_LOCATION } from "../../shared/src/index";
import { api } from "./trpc";
import { achievementLines } from "./report";
import type { Me, Notify, Run } from "./types";
import Bar from "./Bar";

interface Props {
  me: Me;
  fight: NonNullable<Me["fight"]>;
  run: Run;
  notify: Notify;
}

function notifyOutcome(outcome: string, notify: Notify) {
  if (outcome === "won") notify("You win.");
  else if (outcome === "lost") notify("You were defeated and wake up at " + nameOf("locations", START_LOCATION));
  else if (outcome === "fled") notify("You get away.");
}

export default function FightPanel({ me, fight, run, notify }: Props) {
  const enemyMaxHp = getEnemy(fight.enemyId)?.hp ?? fight.enemyHp;
  const enemyName = nameOf("enemies", fight.enemyId);

  const handleAttack = async () =>
    run(async () => {
      const result = await api.attack.mutate();
      if (result.crit) notify("Critical hit!");
      notifyOutcome(result.outcome, notify);
      notify(...achievementLines(result.achievements));
    });

  const handleFlee = async () =>
    run(async () => {
      const result = await api.flee.mutate();
      if (result.outcome === "ongoing") notify("You fail to get away and the enemy hits you.");
      notifyOutcome(result.outcome, notify);
    });

  const eatItems = me.inventory.filter((item) => getItem(item.itemId)?.heal !== undefined);

  return (
    <>
      <h3>{enemyName}</h3>
      <p>HP {fight.enemyHp} / {enemyMaxHp}</p>
      <Bar fraction={fight.enemyHp / enemyMaxHp} label={`HP ${fight.enemyHp} / ${enemyMaxHp}`} />
      <p>Your HP {me.hp} / {me.maxHp}</p>
      <Bar fraction={me.hp / me.maxHp} label={`HP ${me.hp} / ${me.maxHp}`} />
      <button onClick={handleAttack}>Attack</button>
      <button onClick={handleFlee}>Flee</button>
      {eatItems.map((item) => (
        <button
          key={item.itemId}
          onClick={() => void run(async () => {
            const result = await api.eat.mutate({ itemId: item.itemId });
            notifyOutcome(result.outcome, notify);
          })}
        >
          Eat {nameOf("items", item.itemId)}
        </button>
      ))}
    </>
  );
}
