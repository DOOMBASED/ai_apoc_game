import { useState } from "react";
import { MAP_ROWS, getLocation, lineCells, tripFraction } from "../../shared/src/index";
import type { Me } from "./types";

export default function MapPanel({ me, serverNow }: { me: Me; serverNow: number }) {
  const [failed, setFailed] = useState(false);
  const from = getLocation(me.locationId);
  if (failed || !from) return null;

  const active = me.active;
  const to = active?.actionId === "travel" ? getLocation(active.targetId ?? "") : undefined;
  let cell = { x: from.x, y: from.y };
  if (active && to) {
    const path = [cell, ...lineCells(from, to)];
    const fraction = tripFraction(active.legMs, active.leg, serverNow - active.startedAt);
    cell = path[Math.floor(fraction * (path.length - 1))] ?? cell;
  }
  const left = `${((cell.x + 0.5) / (MAP_ROWS[0]?.length ?? 1)) * 100}%`;
  const top = `${((cell.y + 0.5) / MAP_ROWS.length) * 100}%`;

  return (
    <div style={{ position: "relative" }}>
      <img src="/assets/map.webp" alt="World map" style={{ display: "block", width: "100%" }} onError={() => setFailed(true)} />
      <div
        aria-hidden="true"
        style={{ position: "absolute", left, top, width: 14, height: 14, borderRadius: "50%", background: "var(--warn)", transform: "translate(-50%, -50%)" }}
      />
    </div>
  );
}
