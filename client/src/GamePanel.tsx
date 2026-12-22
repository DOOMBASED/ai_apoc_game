import LogPanel from "./LogPanel";
import MainPanel from "./MainPanel";
import SettingsPanel from "./SettingsPanel";
import { useSettings } from "./settings";
import StatsPanel from "./StatsPanel";
import TopBar from "./TopBar";
import type { Me, Notify, Run } from "./types";

interface Props {
  me: Me;
  serverNow: number;
  run: Run;
  notify: Notify;
  log: string[];
}

export default function GamePanel({ me, serverNow, run, notify, log }: Props) {
  const [settings, setSettings] = useSettings();
  return (
    <div>
      <section className="panel"><TopBar me={me} /></section>
      <section className="panel"><MainPanel me={me} serverNow={serverNow} run={run} notify={notify} /></section>
      <section className="panel"><LogPanel lines={log} typed={settings.typed && !settings.reduceMotion} /></section>
      <section className="panel"><StatsPanel me={me} /></section>
      <section className="panel"><SettingsPanel settings={settings} onChange={setSettings} /></section>
    </div>
  );
}
