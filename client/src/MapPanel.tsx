import { useState } from "react";
import { LOCATIONS, MAP_ROWS, getLocation, lineCells, nameOf, tripProgress } from "../../shared/src/index";
import { reportLines } from "./report";
import { api } from "./trpc";
import type { Me, Notify, Run } from "./types";

export default function MapPanel({ me, serverNow, run, notify }: { me: Me; serverNow: number; run: Run; notify: Notify }) {
  const [failed, setFailed] = useState(false);
  const from = getLocation(me.locationId);
  const linkedIds = new Set(from?.links.map((l) => l.to) ?? []);
  const busy = me.active !== null;
  const isUnlocked = (id: string) => me.unlocked.includes(id) || id === me.locationId;
  const isDiscovered = (id: string) => id === me.locationId || me.discovered.includes(id);

  const travel = (toLocationId: string) => async () => {
    const result = await api.travel.mutate({ toLocationId });
    notify(...reportLines(result.report), "You set out for " + nameOf("locations", toLocationId) + ".");
  };

  if (!from) return null;

  const active = me.active;
  const to = active?.actionId === "travel" ? getLocation(active.targetId ?? "") : undefined;
  let cell = { x: from.x, y: from.y };
  if (active && to) {
    const path = [cell, ...lineCells(from, to)];
    const fraction = tripProgress(active, serverNow).fraction;
    cell = path[Math.floor(fraction * (path.length - 1))] ?? cell;
  }
  const left = `${((cell.x + 0.5) / (MAP_ROWS[0]?.length ?? 1)) * 100}%`;
  const top = `${((cell.y + 0.5) / MAP_ROWS.length) * 100}%`;

  if (failed) {
    return (
      <>
        <h3>Travel</h3>
        {[...linkedIds].filter(isUnlocked).map((id) => (
          <button key={id} disabled={busy} onClick={() => void run(travel(id))}>
            Travel to {nameOf("locations", id)}
          </button>
        ))}
      </>
    );
  }

  return (
    <div className="map-panel" style={{ position: "relative" }}>
      <img src="/assets/map.webp" alt="World map" style={{ display: "block", width: "100%" }} onError={() => setFailed(true)} />
      <div
        aria-hidden="true"
        style={{ position: "absolute", left, top, width: 14, height: 14, borderRadius: "50%", background: "var(--warn)", zIndex: 1, transform: "translate(-50%, -50%)" }}
      />
      {Object.entries(LOCATIONS).filter(([id]) => isUnlocked(id)).map(([id, loc]) => {
        const left = `${((loc.x + 0.5) / MAP_ROWS[0].length) * 100}%`;
        const top = `${((loc.y + 0.5) / MAP_ROWS.length) * 100}%`;
        const colW = `${(MAP_ROWS[0].length === 1 ? 100 : 100 / MAP_ROWS[0].length * 2)}%`;
        const rowH = `${(MAP_ROWS.length === 1 ? 100 : 100 / MAP_ROWS.length * 2)}%`;
        return isDiscovered(id) ? (
          <div
            key={`icon-${id}`}
            aria-hidden="true"
            className="map-icon"
            style={{ position: "absolute", left, top, width: colW, height: rowH, backgroundImage: `url(/assets/locations/${id}.webp)`, maskImage: `url(/assets/locations/${id}.webp)` }}
          />
        ) : (
          <div key={`unknown-${id}`} aria-hidden="true" className="map-unknown" style={{ position: "absolute", left, top }}>?</div>
        );
      })}
      {Object.entries(LOCATIONS).filter(([id]) => isUnlocked(id)).map(([id, loc]) => {
        const linked = linkedIds.has(id);
        const isPlayer = id === me.locationId;
        return (
          <button
            key={id}
            className="map-marker"
            aria-label={`Travel to ${nameOf("locations", id)}`}
            disabled={!linked || busy}
            style={{
              position: "absolute",
              left: `${((loc.x + 0.5) / MAP_ROWS[0].length) * 100}%`,
              top: `${((loc.y + 0.5) / MAP_ROWS.length) * 100}%`,
              transform: "translate(-50%, 60%)",
              ...(isPlayer ? { color: "var(--warn)" } : {}),
            }}
            onClick={() => void run(travel(id))}
          >
            {nameOf("locations", id)}
          </button>
        );
      })}
    </div>
  );
}
