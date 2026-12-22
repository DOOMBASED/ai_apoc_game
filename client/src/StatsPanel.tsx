import { ATTRIBUTE_IDS, SKILL_IDS, attributeModifier, levelForXp, nameOf } from "../../shared/src/index";
import { useState } from "react";
import type { ReactNode } from "react";
import type { Me } from "./types";

function Section({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(() => window.matchMedia("(min-width: 700px)").matches);
  return (
    <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>{title}</summary>
      <ul>{children}</ul>
    </details>
  );
}

export default function StatsPanel({ me }: { me: Me }) {
  const xpBySkill: Record<string, number> = Object.fromEntries(me.skills.map((s) => [s.skill, s.xp]));
  return (
    <div className="stats">
      <Section title="Attributes">
        {ATTRIBUTE_IDS.map((id) => {
          const score = me.attributes[id] ?? 10;
          return <li key={id}>{nameOf("attributes", id)}: {score} ({attributeModifier(score)})</li>;
        })}
      </Section>
      <Section title="Skills">
        {SKILL_IDS.map((id) => {
          const xp = xpBySkill[id] ?? 0;
          return <li key={id}>{nameOf("skills", id)}: {xp} xp (level {levelForXp(xp)})</li>;
        })}
      </Section>
      <Section title="Inventory">
        {me.inventory.map((i) => (
          <li key={i.itemId}>{nameOf("items", i.itemId)} x{i.qty}</li>
        ))}
      </Section>
    </div>
  );
}
