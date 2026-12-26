import { nameOf, getEnemy, getItem, fightLines, gainText } from "../../shared/src/index";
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


export default function FightPanel({ me, fight, run, notify }: Props) {
  const enemyMaxHp = getEnemy(fight.enemyId)?.hp ?? fight.enemyHp;
  const enemyName = nameOf("enemies", fight.enemyId);

  const handleAttack = async () =>
    run(async () => {
      const result = await api.attack.mutate();
      notify(...fightLines(fight.enemyId, { type: "attack" }, result, me.maxHp, Math.random));
      if (result.outcome === "won") {
        const gains = gainText(result.loot, result.xp);
        if (gains) notify("You gain " + gains + ".");
        notify(...achievementLines(result.achievements));
      }
    });

  const handleFlee = async () =>
    run(async () => {
      const result = await api.flee.mutate();
      notify(...fightLines(fight.enemyId, { type: "flee" }, result, me.maxHp, Math.random));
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
            notify(...fightLines(fight.enemyId, { type: "eat", itemId: item.itemId }, result, me.maxHp, Math.random));
          })}
        >
          Eat {nameOf("items", item.itemId)}
        </button>
      ))}
    </>
  );
}
