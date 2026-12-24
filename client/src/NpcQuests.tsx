import {
  acceptProblem,
  descOf,
  getQuest,
  goalText,
  goalsMet,
  nameOf,
  questsFrom,
  rewardText,
} from "../../shared/src/index";
import { reportLines } from "./report";
import { api } from "./trpc";
import type { Me, Notify, Run } from "./types";

interface Props {
  me: Me;
  npcId: string;
  run: Run;
  notify: Notify;
}

export default function NpcQuests({ me, npcId, run, notify }: Props) {
  const questIds = questsFrom(npcId, me.quests, me.day);
  if (questIds.length === 0) return null;

  const handleQuest = async (questId: string, action: "accept" | "turnIn") => {
    const result =
      action === "accept"
        ? await api.acceptQuest.mutate({ questId })
        : await api.turnInQuest.mutate({ questId });
    const questName = nameOf("quests", questId);
    notify(
      ...reportLines(result.report),
      action === "accept"
        ? `You accept ${questName}.`
        : `You finish ${questName}: ${rewardText(getQuest(questId)?.reward ?? { credits: 0, items: [], xp: [] })}.`,
    );
  };

  const inventory: Record<string, number> = {};
  for (const item of me.inventory) {
    inventory[item.itemId] = (inventory[item.itemId] ?? 0) + item.qty;
  }

  return (
    <>
      <h4>Quests</h4>
      {questIds.map((questId) => {
        const row = me.quests.find((q) => q.questId === questId);
        const quest = getQuest(questId);
        if (!quest) return null;

        const questName = nameOf("quests", questId);
        const status = row?.status ?? null;
        const problem = status === "active" ? null : acceptProblem(questId, me.quests, me.day);
        const progress = row?.progress ?? [];
        const hasInventory = status === "active" || status === "dropped";

        return (
          <div key={questId}>
            <div>{questName}</div>
            <div>{descOf("quests", questId)}</div>
            {quest.goals.map((goal, i) => {
              const n =
                goal.kind === "bring" && hasInventory
                  ? Math.min(inventory[goal.id ?? ""] ?? 0, goal.count)
                  : progress[i] ?? 0;
              return (
                <div key={i}>
                  {goalText(goal)}: {n} of {goal.count}
                </div>
              );
            })}
            <div className="level">Reward: {rewardText(quest.reward)}</div>
            {status === "active" ? (
              <button
                aria-label={`Hand in ${questName}`}
                disabled={!goalsMet(questId, progress, inventory)}
                onClick={() => void run(() => handleQuest(questId, "turnIn"))}
              >
                Hand in
              </button>
            ) : status === "dropped" ? (
              <>
                <button
                  aria-label={`Resume ${questName}`}
                  disabled={problem !== null}
                  onClick={() => void run(() => handleQuest(questId, "accept"))}
                >
                  Resume
                </button>
                {problem ? <span> {problem}</span> : null}
              </>
            ) : (
              <>
                <button
                  aria-label={`Accept ${questName}`}
                  disabled={problem !== null}
                  onClick={() => void run(() => handleQuest(questId, "accept"))}
                >
                  Accept
                </button>
                {problem ? <span> {problem}</span> : null}
              </>
            )}
          </div>
        );
      })}
    </>
  );
}
