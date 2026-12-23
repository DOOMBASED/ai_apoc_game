import { useEffect, useRef } from "react";
import { THEME, nameOf, tripFraction } from "../../shared/src/index";
import type { Me } from "./types";

function statusFor(me: Me | null, serverNow: number): string {
  const active = me?.active;
  if (!active) return "";
  if (active.pending) return "Choose!";
  if (active.actionId === "rest") return "Resting";
  const elapsed = Math.max(0, serverNow - active.startedAt);
  if (active.actionId === "travel") {
    return `[${Math.round(tripFraction(active.legMs, active.leg, elapsed) * 100)}%] Travelling`;
  }
  const cycleMs = active.endsAt - active.startedAt;
  const percent = cycleMs > 0 ? Math.floor(((elapsed % cycleMs) / cycleMs) * 100) : 0;
  return `[${percent}%] ${nameOf("actions", active.actionId)}`;
}

export function useTabTitle(me: Me | null, serverNow: number): void {
  const wasRunning = useRef(false);
  const stopped = useRef(false);
  useEffect(() => {
    const active = me?.active;
    const running = !!active && active.actionId !== "travel" && active.actionId !== "rest";
    if (wasRunning.current && !active && document.hidden) stopped.current = true;
    if (!document.hidden || active) stopped.current = false;
    wasRunning.current = running;
    const status = stopped.current ? "STOPPED" : statusFor(me, serverNow);
    document.title = status ? `${status} - ${THEME.title}` : THEME.title;
  }, [me, serverNow]);
}
