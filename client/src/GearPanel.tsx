import { EQUIP_SLOTS, gearBonus, getItem, nameOf } from "../../shared/src/index";
import type { EquipSlot } from "../../shared/src/index";
import { reportLines } from "./report";
import { api } from "./trpc";
import type { Me, Notify, Run } from "./types";

function bonusText(itemId: string): string {
  const item = getItem(itemId);
  const parts = [item?.attack ? `+${item.attack} attack` : "", item?.defence ? `+${item.defence} defence` : ""];
  return parts.filter(Boolean).join(", ");
}

export function EquipButton({ me, itemId, run, notify }: { me: Me; itemId: string; run: Run; notify: Notify }) {
  if (me.fight) return null;
  const equip = async () => {
    const result = await api.equip.mutate({ itemId });
    notify(...reportLines(result.report), `You equip ${nameOf("items", itemId)}.`);
  };
  return (
    <>
      <div className="level">{bonusText(itemId)}</div>
      <button aria-label={`Equip ${nameOf("items", itemId)}`} onClick={() => void run(equip)}>Equip</button>
    </>
  );
}

export default function GearPanel({ me, run, notify }: { me: Me; run: Run; notify: Notify }) {
  const total = gearBonus(me.equipment.map((e) => e.itemId), me.attributes.tech ?? 10);
  const unequip = (slot: EquipSlot, itemId: string) => async () => {
    const result = await api.unequip.mutate({ slot });
    notify(...reportLines(result.report), `You take off ${nameOf("items", itemId)}.`);
  };
  return (
    <>
      <h3>Equipment</h3>
      <ul className="slots">
        {EQUIP_SLOTS.map((slot) => {
          const itemId = me.equipment.find((e) => e.slot === slot)?.itemId;
          return (
            <li key={slot}>
              <div className="level">{slot}</div>
              <div>{itemId ? nameOf("items", itemId) : "Empty"}</div>
              {itemId && !me.fight ? (
                <button aria-label={`Remove ${nameOf("items", itemId)}`} onClick={() => void run(unequip(slot, itemId))}>Remove</button>
              ) : null}
            </li>
          );
        })}
        <li>
          <div className="level">total</div>
          <div>+{total.attack} attack</div>
          <div>+{total.defence} defence</div>
        </li>
      </ul>
    </>
  );
}
