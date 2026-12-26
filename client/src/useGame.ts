import { useCallback, useEffect, useRef, useState } from "react";
import { restedHp } from "../../shared/src/index";
import { reportLines } from "./report";
import { api } from "./trpc";
import type { Me, LogLine } from "./types";
import { rememberCharacter } from "./characters";

// Holds the player, the message log and the server clock, and reloads when a timer ends.
export function useGame() {
  const [me, setMe] = useState<Me | null>(null);
  const [log, setLog] = useState<LogLine[]>([]);
  const [error, setError] = useState("");
  const [clockOffset, setClockOffset] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const latest = useRef(0);
  const refreshing = useRef(false);
  const lastRefresh = useRef(0);

  const logIdRef = useRef(0);

  const notify = useCallback((...lines: string[]) => {
    const added = lines.filter(Boolean);
    if (added.length > 0) {
      const idStart = logIdRef.current;
      logIdRef.current += added.length;
      const newLines: LogLine[] = added.map((text, i) => ({ id: idStart + i + 1, text }));
      setLog((old) => [...old, ...newLines].slice(-50));
    }
  }, []);

  const load = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const request = ++latest.current;
    const data = await api.me.query();
    // The server reports each event once, so log it even if a newer request has started.
    notify(...reportLines(data.report));
    if (request !== latest.current) return;
    rememberCharacter(data.name, token);
    setClockOffset(data.serverNow - Date.now());
    setMe(data);
  }, [notify]);

  const fail = (err: unknown) => setError(err instanceof Error ? err.message : "Something went wrong");

  const run = useCallback(
    async (task: () => Promise<unknown>) => {
      setError("");
      try {
        await task();
      } catch (err) {
        fail(err);
      }
      try {
        await load();
      } catch (err) {
        fail(err);
      }
    },
    [load],
  );

  useEffect(() => {
    const first = setTimeout(() => load().catch(fail), 0);
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [load]);

  const serverNow = now + clockOffset;
  const active = me?.active;
  const due = !!active && !active.pending && serverNow >= active.endsAt;

  // Background reload. It does not clear the error message of the last command.
  useEffect(() => {
    if (!due || refreshing.current || Date.now() - lastRefresh.current < 1000) return;
    refreshing.current = true;
    lastRefresh.current = Date.now();
    load()
      .catch(fail)
      .finally(() => {
        refreshing.current = false;
      });
  }, [due, now, load]);

  // Reload every 10 seconds while hp is regenerating, so the bar stays current.
  const healing = !!me && !me.fight && me.hp < me.maxHp;
  useEffect(() => {
    if (!healing) return;
    const id = setInterval(() => load().catch(fail), 10000);
    return () => clearInterval(id);
  }, [healing, load]);

  const shown =
    me && me.active?.actionId === "rest"
      ? { ...me, hp: Math.max(me.hp, restedHp(me.maxHp, active!.endsAt - serverNow)) }
      : me;

  return { me: shown, log, error, serverNow, run, notify };
}
