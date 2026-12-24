import { useEffect, useRef, useState } from "react";

function TypedLine({ text }: { text: string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setShown((n) => Math.min(text.length, n + 1)), 20);
    return () => clearInterval(id);
  }, [text]);
  return <><span>{text.slice(0, shown)}</span><span style={{ visibility: "hidden" }}>{text.slice(shown)}</span></>;
}

export default function LogPanel({ lines, typed }: { lines: string[]; typed: boolean }) {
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
          <div key={`${first + i}:${line}`}>{typed && i === recent.length - 1 ? <TypedLine text={line} /> : line}</div>
        ))}
      </div>
    </>
  );
}
