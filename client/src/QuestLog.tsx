import { ACHIEVEMENTS, descOf, getNpc, getQuest, goalText, nameOf } from "../../shared/src/index";
import { reportLines } from "./report";
import { api } from "./trpc";
import type { Me, Notify, Run } from "./types";

interface Props {
  me: Me;
  run: Run;
  notify: Notify;
}

export default function QuestLog({ me, run, notify }: Props) {
  const activeQuests = me.quests.filter((q) => q.status === "active");
  const earned = me.achievements.length;
  const total = Object.keys(ACHIEVEMENTS).length;

  const dropQuest = async (questId: string, questName: string) => {
    const result = await api.dropQuest.mutate({ questId });
    notify(...reportLines(result.report), `You drop ${questName}. Your progress is kept.`);
  };

  return (
    <>
      <details open={false}>
        <summary>Quests ({activeQuests.length})</summary>
        {activeQuests.length === 0 ? (
          <p>No active quests.</p>
        ) : (
          <ul>
            {activeQuests.map((q) => {
              const quest = getQuest(q.questId);
              if (!quest) return null;
              const npc = getNpc(quest.npcId);
              const npcName = nameOf("npcs", quest.npcId);
              const placeName = npc ? nameOf("locations", npc.locationId) : "";
              return (
                <li key={q.questId}>
                  <strong>{nameOf("quests", q.questId)}</strong> — {npcName} at {placeName}
                  <ul>
                    {quest.goals.map((goal, i) => (
                      <li key={i}>{goalText(goal)}: {q.progress[i] ?? 0} of {goal.count}</li>
                    ))}
                  </ul>
                  {!me.fight ? (
                    <button
                      aria-label={`Drop ${nameOf("quests", q.questId)}`}
                      onClick={() => void run(() => dropQuest(q.questId, nameOf("quests", q.questId)))}
                    >
                      Drop
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </details>
      <details open={false}>
        <summary>Achievements ({earned} of {total})</summary>
        <ul>
          {Object.entries(ACHIEVEMENTS).map(([id]) => {
            const earned_ = me.achievements.includes(id);
            return (
              <li key={id} className={earned_ ? undefined : "level"}>
                <strong>{nameOf("achievements", id)}</strong>: {descOf("achievements", id)}
              </li>
            );
          })}
        </ul>
      </details>
    </>
  );
}
