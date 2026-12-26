import { useEffect, useRef, useState } from "react";
import type { TypingMood } from "../../shared/src/typing";
import { TYPING_PACES, planTyping } from "../../shared/src/typing";
import type { LogLine } from "./types";
import { playKey } from "./sound";

function TypedLine({ text, mood, onDone }: { text: string; mood: TypingMood; onDone: () => void }) {
  const [storedMood] = useState(mood);
  const [shown, setShown] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const steps = planTyping(text, TYPING_PACES[storedMood], Math.random);
    let i = 0;

    function run(): void {
      if (i >= steps.length) { onDoneRef.current(); return; }
      const step = steps[i];
      i++;
      timerRef.current = setTimeout(() => {
        setShown(step.shown);
        if (step.key) playKey();
        run();
      }, step.waitMs);
    }

    run();
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [text, storedMood]);

  return <><span>{shown}</span><span style={{ visibility: "hidden" }}>{text.slice(shown.length)}</span></>;
}

export default function LogPanel({ lines, typed, mood }: { lines: LogLine[]; typed: boolean; mood: TypingMood }) {
  const box = useRef<HTMLDivElement>(null);
  const [doneId, setDoneId] = useState(0);

  const MAX_WAITING = 4;
  const newestId = lines.length > 0 ? lines[lines.length - 1].id : 0;
  const typedId = typed ? Math.max(doneId + 1, newestId - MAX_WAITING + 1) : 0;

  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [lines, doneId]);

  const recent = lines.slice(-30);
  return (
    <>
      <h2>Log</h2>
      <div className="log" ref={box} aria-live="polite">
        {typed && typedId > 0
          ? recent
              .filter((line) => line.id <= typedId)
              .map((line) =>
                line.id < typedId
                  ? <div key={line.id}>{line.text}</div>
                  : <div key={line.id}><TypedLine text={line.text} mood={mood} onDone={() => setDoneId(line.id)} /></div>
              )
          : recent.map((line) => <div key={line.id}>{line.text}</div>)}
      </div>
    </>
  );
}
