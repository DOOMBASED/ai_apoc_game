import { descOf, gainText, getEncounter, nameOf, tripProgress } from "../../shared/src/index";
import Bar from "./Bar";
import { reportLines } from "./report";
import { api } from "./trpc";
import type { Me, Notify, Run } from "./types";

interface Props {
  me: Me;
  serverNow: number;
  run: Run;
  notify: Notify;
}

export default function ActivePanel({ me, serverNow, run, notify }: Props) {
  const active = me.active;
  if (!active) return <p>Idle.</p>;

  const pendingId = active.pending;
  if (pendingId) {
    const encounter = getEncounter(pendingId);
    return (
      <div>
        <h3>{nameOf("encounters", pendingId)}</h3>
        <p>{descOf("encounters", pendingId)}</p>
        {encounter?.choices.map((choice) => {
          const key = `${pendingId}:${choice.id}`;
          const choose = async () => {
            const result = await api.resolveEncounter.mutate({ choiceId: choice.id });
            const key = `${pendingId}:${choice.id}`;
            const title = descOf("choices", result.success ? key : `${key}:fail`);
            const lines: string[] = [title];
            const outcome = result.success ? choice.success : choice.failure;
            const xpMap = outcome?.xp ? { [outcome.xp.skill]: outcome.xp.amount } : {};
            const gain = gainText(outcome?.items ?? [], xpMap);
            if (gain) lines.push(`You gain ${gain}.`);
            if (outcome?.delayMs && outcome.delayMs > 0) {
              lines.push(`This costs you ${Math.ceil(outcome.delayMs / 1000)} seconds.`);
            }
            lines.push(...reportLines(result.report));
            notify(...lines);
          };
          return (
            <button key={choice.id} onClick={() => void run(choose)}>
              {nameOf("choices", key)}
            </button>
          );
        })}
      </div>
    );
  }

  const secondsLeft = Math.max(0, Math.ceil((active.endsAt - serverNow) / 1000));

  const stop = async () => notify(...reportLines((await api.stopAction.mutate()).report));

  if (active.actionId === "rest") {
    return (
      <div>
        <p>Resting: {secondsLeft}s left <button onClick={() => void run(stop)}>Stop</button></p>
        <Bar fraction={(serverNow - active.startedAt) / (active.endsAt - active.startedAt)} label="Resting" />
      </div>
    );
  }

  if (active.actionId === "travel") {
    const label = `Travelling to ${nameOf("locations", active.targetId ?? "")}`;
    const progress = tripProgress(active, serverNow);
    return (
      <div>
        <p>{label}: {Math.ceil(progress.leftMs / 1000)}s left{progress.held ? " (delayed)" : ""}</p>
        <Bar fraction={progress.fraction} label={label} />
      </div>
    );
  }

  const label = nameOf("actions", active.actionId);
  const cycleMs = active.endsAt - active.startedAt;
  const fraction = cycleMs > 0 ? (Math.max(0, serverNow - active.startedAt) % cycleMs) / cycleMs : 0;

  return (
    <div>
      <p>
        {label} <button onClick={() => void run(stop)}>Stop</button>
      </p>
      <Bar fraction={fraction} label={label} />
    </div>
  );
}
