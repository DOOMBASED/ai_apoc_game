import { useEffect, useRef, useState } from "react";
import type { TypingMood } from "../../shared/src/typing";
import { TYPING_PACES, planTyping } from "../../shared/src/typing";
import type { LogLine } from "./types";
import { playKey } from "./sound";

function TypedLine({ text, mood, onDone }: { text: string; mood: TypingMood; onDone: () => void }) {
  const [storedMood] = useState(mood);
  const [shown, setShown] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const steps = planTyping(text, TYPING_PACES[storedMood], Math.random);
    let i = 0;

    function run(): void {
      if (i >= steps.length) { onDone(); return; }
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
  }, [text, storedMood]); // eslint-disable-line react-hooks/exhaustive-deps

  return <><span>{shown}</span><span style={{ visibility: "hidden" }}>{text.slice(shown.length)}</span></>;
}

export default function LogPanel({ lines, typed, mood }: { lines: LogLine[]; typed: boolean; mood: TypingMood }) {
  const box = useRef<HTMLDivElement>(null);
  const [doneId, setDoneId] = useState(0);
  const onDoneRef = useRef<() => void>(() => {});

  const MAX_WAITING = 4;
  const newestId = lines.length > 0 ? lines[lines.length - 1].id : 0;
  const typedId = typed ? Math.max(doneId + 1, newestId - MAX_WAITING + 1) : 0;

  useEffect(() => {
    if (typed && typedId > 0) {
      onDoneRef.current = () => setDoneId(typedId);
    }
  }, [lines, typed, typedId]);

  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [lines, doneId]);

  const recent = lines.slice(-30);
  return (
    <>
      <h2>Log</h2>
      <div className="log" ref={box} aria-live="polite">
        {typed && typedId > 0
          /* eslint-disable react-hooks/refs */
          ? recent
              .filter((line) => line.id <= typedId)
              .map((line) =>
                line.id < typedId
                  ? <div key={line.id}>{line.text}</div>
                  : <div key={line.id}><TypedLine text={line.text} mood={mood} onDone={onDoneRef.current} /></div>
              )
          /* eslint-enable react-hooks/refs */
          : recent.map((line) => <div key={line.id}>{line.text}</div>)}
      </div>
    </>
  );
}
