import { PALETTES } from "./settings";
import type { Settings } from "./settings";
import CharacterSwitch from "./CharacterSwitch";

interface Props {
  settings: Settings;
  onChange: (next: Settings) => void;
}

const TOGGLES = [
  ["crt", "Scanlines and glow"],
  ["typed", "Typed text"],
  ["keySound", "Key sounds"],
  ["reduceMotion", "Reduced motion"],
] as const;

export default function SettingsPanel({ settings, onChange }: Props) {
  return (
    <details>
      <summary>Settings</summary>
      <label>
        Palette{" "}
        <select
          value={settings.palette}
          onChange={(e) => onChange({ ...settings, palette: PALETTES.find((p) => p === e.target.value) ?? "green" })}
        >
          {PALETTES.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </label>
      {TOGGLES.map(([key, label]) => (
        <label key={key}>
          <input type="checkbox" checked={settings[key]} onChange={(e) => onChange({ ...settings, [key]: e.target.checked })} /> {label}
        </label>
      ))}
      <CharacterSwitch playing={true} />
    </details>
  );
}
