import { ATTRIBUTE_IDS, SKILLS, SKILL_IDS, attributeModifier, levelForXp, nameOf } from "../../shared/src/index";
import "./stats.css";
import type { Me } from "./types";

const GROUPS = ["gathering", "artisan", "support", "combat"] as const;

export default function CharacterPanel({ me }: { me: Me }) {
  const xpBySkill: Record<string, number> = Object.fromEntries(me.skills.map((s) => [s.skill, s.xp]));
  return (
    <>
      <h3>Attributes</h3>
      <ul className="stat-grid">
        {ATTRIBUTE_IDS.map((id) => {
          const score = me.attributes[id] ?? 10;
          return <li key={id}>{nameOf("attributes", id)}: {score} ({attributeModifier(score)})</li>;
        })}
      </ul>
      <h3>Skills</h3>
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
      <h3>Inventory</h3>
      <ul className="slots">
        {me.inventory.map((i) => (
          <li key={i.itemId}>
            <div>{nameOf("items", i.itemId)} x{i.qty}</div>
          </li>
        ))}
      </ul>
    </>
  );
}