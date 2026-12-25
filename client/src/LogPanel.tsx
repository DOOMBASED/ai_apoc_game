import { useEffect, useRef, useState } from "react";
import type { TypingMood } from "../../shared/src/typing";
import { TYPING_PACES, planTyping } from "../../shared/src/typing";
import { playKey } from "./sound";

function TypedLine({ text, mood }: { text: string; mood: TypingMood }) {
  const [storedMood] = useState(mood);
  const [shown, setShown] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const steps = planTyping(text, TYPING_PACES[storedMood], Math.random);
    let i = 0;

    function run(): void {
      if (i >= steps.length) return;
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

export default function LogPanel({ lines, typed, mood }: { lines: string[]; typed: boolean; mood: TypingMood }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [lines]);

  const recent = lines.slice(-30);
  const first = lines.length - recent.length;
  return (
    <>
      <h2>Log</h2>
      <div className="log" ref={box} aria-live="polite">
        {recent.map((line, i) => (
          <div key={`${first + i}:${line}`}>{typed && i === recent.length - 1 ? <TypedLine text={line} mood={mood} /> : line}</div>
        ))}
      </div>
    </>
  );
}
