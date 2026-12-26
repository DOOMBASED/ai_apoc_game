import { ACHIEVEMENTS, descOf, gainText, nameOf, rewardText } from "../../shared/src/index";
import type { Me } from "./types";

// Turns a server report into log lines.
export function reportLines(report: Me["report"]): string[] {
  const lines: string[] = [];
  if (report.cycles > 0 && report.awayMs >= 60000) {
    const gains = [
      ...Object.entries(report.items).map(([id, qty]) => `+${qty} ${nameOf("items", id)}`),
      ...Object.entries(report.xp).map(([id, xp]) => `+${xp} ${nameOf("skills", id)} xp`),
    ];
    lines.push(`While you were away (${Math.round(report.awayMs / 60000)} min): ${gains.join(", ")}`);
  }
  if (report.cycles > 0 && report.awayMs < 60000) {
    const items = Object.entries(report.items).map(([id, qty]) => ({ itemId: id, qty }));
    lines.push(`You gain ${gainText(items, report.xp)}.`);
  }
  if (report.stop === "materials") lines.push("Stopped: out of materials.");
  if (report.stop === "cap") lines.push("Stopped: the offline limit was reached.");
  if (report.stop === "stopped") lines.push("Stopped.");
  if (report.event === "arrived") {
    const placeDesc = descOf("locations", report.placeId ?? "");
    lines.push(`You arrive at ${nameOf("locations", report.placeId ?? "")}.${placeDesc ? ` ${placeDesc}` : ""}`);
  }
  if (report.event === "rested") lines.push("You finish resting.");
  if (report.event === "encounter") {
    const encounterDesc = descOf("encounters", report.encounterId ?? "");
    if (encounterDesc) lines.push(encounterDesc);
  }
  if (report.event === "fight") {
    const encounterDesc = descOf("encounters", report.encounterId ?? "");
    if (encounterDesc) lines.push(encounterDesc);
    lines.push("You are ambushed!");
  }
  if (report.achievements) lines.push(...achievementLines(report.achievements));
  return lines;
}

export function achievementLines(ids: string[]): string[] {
  const lines: string[] = [];
  for (const id of ids) {
    const entry = Object.entries(ACHIEVEMENTS).find(([key]) => key === id);
    if (entry) {
      const [achievementId, def] = entry;
      lines.push(`Achievement: ${nameOf("achievements", achievementId)} (${rewardText(def.reward)})`);
    }
  }
  return lines;
}
