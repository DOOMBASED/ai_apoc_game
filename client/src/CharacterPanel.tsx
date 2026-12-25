import { ATTRIBUTE_IDS, SKILLS, SKILL_IDS, attributeModifier, getItem, levelForXp, nameOf, slotOf } from "../../shared/src/index";
import "./stats.css";
import { reportLines } from "./report";
import { api } from "./trpc";
import GearPanel, { EquipButton } from "./GearPanel";
import QuestLog from "./QuestLog";
import type { Me, Run, Notify } from "./types";

const GROUPS = ["gathering", "artisan", "support", "combat"] as const;

export default function CharacterPanel({ me, run, notify }: { me: Me; run: Run; notify: Notify }) {
  const xpBySkill: Record<string, number> = Object.fromEntries(me.skills.map((s) => [s.skill, s.xp]));
  const canUse = !me.fight && me.active?.actionId !== "rest" && me.hp < me.maxHp;
  const consume = (itemId: string) => async () => {
    const result = await api.useItem.mutate({ itemId });
    notify(...reportLines(result.report), `You use ${nameOf("items", itemId)} and recover ${result.healed} HP.`);
  };
  return (
    <>
      <details>
        <summary>Attributes</summary>
        <ul className="stat-grid">
          {ATTRIBUTE_IDS.map((id) => {
            const score = me.attributes[id] ?? 10;
            return <li key={id}>{nameOf("attributes", id)}: {score} ({attributeModifier(score)})</li>;
          })}
        </ul>
      </details>
      <details>
        <summary>Skills</summary>
        <div className="skill-groups">
          {GROUPS.map((group) => (
            <div key={group}>
              <h4>{group}</h4>
              <ul>
                {SKILL_IDS.filter((id) => SKILLS[id].category === group).map((id) => {
                  const xp = xpBySkill[id] ?? 0;
                  return (
                    <li key={id}>
                      <span className="level">{levelForXp(xp)}</span> <span>{nameOf("skills", id)}: {xp} xp</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </details>
      <QuestLog me={me} run={run} notify={notify} />
      <GearPanel me={me} run={run} notify={notify} />
      <h3>Inventory</h3>
      <ul className="slots">
        {me.inventory.map((i) => (
          <li key={i.itemId}>
            <div>{nameOf("items", i.itemId)} x{i.qty}</div>
            {getItem(i.itemId)?.heal && !me.fight ? (
              <button aria-label={`Use ${nameOf("items", i.itemId)}`} disabled={!canUse} onClick={() => void run(consume(i.itemId))}>Use</button>
            ) : null}
            {slotOf(i.itemId) ? <EquipButton me={me} itemId={i.itemId} run={run} notify={notify} /> : null}
          </li>
        ))}
      </ul>
    </>
  );
}
