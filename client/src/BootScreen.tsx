import { useEffect, useRef, useState } from "react";
import { BOOT_LINES } from "../../shared/src/index";

const TEXT = BOOT_LINES.join("\n");

export default function BootScreen({ onDone, typed }: { onDone: () => void; typed: boolean }) {
  const [shown, setShown] = useState(0);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    const skip = () => done.current();
    let count = 0;
    const id = setInterval(() => {
      // One character at a time, or one line at a time when typed text is off.
      const nextBreak = TEXT.indexOf("\n", count + 1);
      count = typed ? count + 1 : nextBreak < 0 ? TEXT.length : nextBreak;
      setShown(count);
      if (count >= TEXT.length) {
        clearInterval(id);
        done.current();
      }
    }, typed ? 15 : 300);
    window.addEventListener("keydown", skip);
    window.addEventListener("click", skip);
    return () => {
      clearInterval(id);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("click", skip);
    };
  }, [typed]);

  return (
    <div>
      <pre>{TEXT.slice(0, shown)}</pre>
      <p>Press any key to skip</p>
    </div>
  );
}
