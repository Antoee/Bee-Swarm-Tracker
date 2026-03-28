"use client";

import { cn } from "@/lib/utils";
import type { Quest, QuestTask } from "@/lib/types";
import { CheckCircle2, Circle, Sparkles } from "lucide-react";
import { getQuestGiverAsset } from "@/lib/asset-paths";

interface QuestCardProps {
  quest: Quest;
}

export function QuestCard({ quest }: QuestCardProps) {
  const completedTasks = quest.tasks.filter((t) => t.isCompleted).length;
  const totalTasks = quest.tasks.length;
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <div
      className={cn(
        "group relative rounded-xl bg-card border overflow-hidden transition-all duration-300",
        quest.isCompleted
          ? "border-emerald-500/30 bg-emerald-500/5"
          : quest.type === "beesmas"
          ? "border-cyan-500/30"
          : quest.type === "event"
          ? "border-purple-500/30"
          : "border-border hover:border-primary/30"
      )}
    >
      {/* Type Badge */}
      {quest.type && quest.type !== "normal" && (
        <div className="absolute top-3 right-3">
          <span
            className={cn(
              "flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium",
              quest.type === "beesmas"
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                : "bg-purple-500/10 text-purple-400 border border-purple-500/20"
            )}
          >
            <Sparkles className="h-3 w-3" />
            {quest.type === "beesmas" ? "Beesmas" : "Event"}
          </span>
        </div>
      )}

      <div className="p-4">
        {/* Quest Header */}
        <div className="flex items-start gap-3 mb-4">
          {/* Quest Giver Image */}
          <div className="shrink-0 h-12 w-12 rounded-lg bg-muted border border-border flex items-center justify-center overflow-hidden">
            {(quest.giverImage || getQuestGiverAsset(quest.giver)) ? (
              <img
                src={quest.giverImage || getQuestGiverAsset(quest.giver)!}
                alt={quest.giver}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-2xl">
                {quest.giver.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-foreground truncate pr-16">
              {quest.name}
            </h3>
            <p className="text-sm text-muted-foreground">{quest.giver}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-muted-foreground">Progress</span>
            <span
              className={cn(
                "font-medium",
                progress === 100 ? "text-emerald-400" : "text-foreground"
              )}
            >
              {completedTasks}/{totalTasks} tasks
            </span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500 progress-animated",
                progress === 100 ? "bg-emerald-500" : "bg-primary"
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Tasks */}
        <div className="space-y-2">
          {quest.tasks.map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}
        </div>
      </div>
    </div>
  );
}

function TaskItem({ task }: { task: QuestTask }) {
  const progress = task.required > 0 ? (task.current / task.required) * 100 : 0;
  const isMissing = progress < 50;

  return (
    <div
      className={cn(
        "flex items-start gap-2 p-2 rounded-lg transition-colors",
        task.isCompleted ? "bg-emerald-500/5" : "bg-muted/30"
      )}
    >
      <div className="shrink-0 mt-0.5">
        {task.isCompleted ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        ) : (
          <Circle
            className={cn(
              "h-4 w-4",
              isMissing ? "text-red-400" : "text-muted-foreground"
            )}
          />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "text-sm",
            task.isCompleted
              ? "text-emerald-400 line-through"
              : "text-foreground"
          )}
        >
          {task.description}
        </p>
        {!task.isCompleted && (
          <div className="flex items-center gap-2 mt-1">
            <div className="flex-1 h-1 rounded-full bg-muted overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  isMissing ? "bg-red-500" : "bg-primary"
                )}
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>
            <span
              className={cn(
                "text-xs font-mono shrink-0",
                isMissing ? "text-red-400" : "text-muted-foreground"
              )}
            >
              {task.current.toLocaleString()}/{task.required.toLocaleString()}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
