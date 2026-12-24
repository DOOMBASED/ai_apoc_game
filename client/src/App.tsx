import { useState } from "react";
import { THEME } from "../../shared/src/index";
import BootScreen from "./BootScreen";
import CharacterSwitch from "./CharacterSwitch";
import CreateCharacter from "./CreateCharacter";
import GamePanel from "./GamePanel";
import { loadSettings } from "./settings";
import { useGame } from "./useGame";
import { useTabTitle } from "./useTabTitle";

function needsBoot(): boolean {
  return !sessionStorage.getItem("booted") && !loadSettings().reduceMotion;
}

export default function App() {
  const { me, log, error, serverNow, run, notify } = useGame();
  const [booting, setBooting] = useState(needsBoot);
  useTabTitle(me, serverNow);

  if (booting) {
    const done = () => {
      sessionStorage.setItem("booted", "1");
      setBooting(false);
    };
    return <BootScreen typed={loadSettings().typed} onDone={done} />;
  }

  return (
    <div>
      {me ? (
        <GamePanel me={me} serverNow={serverNow} run={run} notify={notify} log={log} />
      ) : (
        <>
          <h1>{THEME.title}</h1>
          <CreateCharacter run={run} />
          <CharacterSwitch playing={false} />
        </>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
