import { useState } from "react";
import {
  ATTRIBUTE_IDS,
  BASE_SCORE,
  MAX_START_SCORE,
  POINTS_TO_SPEND,
  PRESETS,
  attributeModifier,
  descOf,
  nameOf,
} from "../../shared/src/index";
import { api } from "./trpc";
import type { Run } from "./types";

export default function CreateCharacter({ run }: { run: Run }) {
  const [name, setName] = useState("");
  const [scores, setScores] = useState<Record<string, number>>(() =>
    Object.fromEntries(ATTRIBUTE_IDS.map((id) => [id, BASE_SCORE])),
  );
  const spent = ATTRIBUTE_IDS.reduce((sum, id) => sum + (scores[id] ?? BASE_SCORE) - BASE_SCORE, 0);
  const left = POINTS_TO_SPEND - spent;

  function change(id: string, delta: number) {
    const next = (scores[id] ?? BASE_SCORE) + delta;
    if (next < BASE_SCORE || next > MAX_START_SCORE) return;
    if (delta > 0 && left <= 0) return;
    setScores({ ...scores, [id]: next });
  }

  async function create() {
    const { token } = await api.createCharacter.mutate({ name, attributes: scores });
    localStorage.setItem("token", token);
  }

  return (
    <div>
      <h2>Create your character</h2>
      <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
      <h3>Presets</h3>
      {Object.entries(PRESETS).map(([id, preset]) => (
        <button key={id} title={descOf("presets", id)} onClick={() => setScores({ ...preset.attributes })}>
          {nameOf("presets", id)}
        </button>
      ))}
      <h3>Attributes ({left} points left)</h3>
      <ul>
        {ATTRIBUTE_IDS.map((id) => {
          const score = scores[id] ?? BASE_SCORE;
          return (
            <li key={id}>
              {nameOf("attributes", id)}: {score} (modifier {attributeModifier(score)}){" "}
              <button aria-label={`Lower ${nameOf("attributes", id)}`} onClick={() => change(id, -1)}>-</button>
              <button aria-label={`Raise ${nameOf("attributes", id)}`} onClick={() => change(id, 1)}>+</button>
            </li>
          );
        })}
      </ul>
      <button disabled={left !== 0 || name.length < 3} onClick={() => void run(create)}>
        Create character
      </button>
    </div>
  );
}
