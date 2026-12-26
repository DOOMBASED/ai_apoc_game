import FightPanel from "./FightPanel";
import LogPanel from "./LogPanel";
import MainPanel from "./MainPanel";
import MapPanel from "./MapPanel";
import SettingsPanel from "./SettingsPanel";
import { useSettings } from "./settings";
import CharacterPanel from "./CharacterPanel";
import TopBar from "./TopBar";
import type { Me, LogLine, Notify, Run } from "./types";
import { typingMood } from "../../shared/src/typing";
import "./layout.css";

interface Props {
  me: Me;
  serverNow: number;
  run: Run;
  notify: Notify;
  log: LogLine[];
}

export default function GamePanel({ me, serverNow, run, notify, log }: Props) {
  const [settings, setSettings] = useSettings();
  const mood = typingMood({ fighting: Boolean(me.fight), pending: Boolean(me.active?.pending) });
  return (
    <div className="game">
      <section className="panel area-top">
        <TopBar me={me} />
        <SettingsPanel settings={settings} onChange={setSettings} />
      </section>
      {me.fight ? (
        <section className="panel area-fight"><FightPanel me={me} fight={me.fight} run={run} notify={notify} /></section>
      ) : (
        <>
          <section className="panel area-map"><MapPanel me={me} serverNow={serverNow} run={run} notify={notify} /></section>
          <section className="panel area-main"><MainPanel key={me.locationId} me={me} serverNow={serverNow} run={run} notify={notify} /></section>
        </>
      )}
      <section className="panel area-log"><LogPanel lines={log} typed={settings.typed && !settings.reduceMotion} mood={mood} /></section>
      <section className="panel area-stats"><CharacterPanel me={me} run={run} notify={notify} /></section>
    </div>
  );
}
