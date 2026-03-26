"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useTasks } from "@/hooks/useTasks";
import { useAppStore } from "@/store/useAppStore";
import { TaskCard } from "./TaskCard";
import { TaskStatus } from "@/types/task";
import { Inbox, Sun, CalendarDays, Layers, Star, BookOpen, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

// 뷰별 헤더 정보
const VIEW_INFO: Record<
  TaskStatus | "ALL",
  { label: string; icon: React.ElementType; color: string; description: string }
> = {
  ALL: {
    label: "전체",
    icon: Layers,
    color: "text-stone-600",
    description: "모든 할 일",
  },
  INBOX: {
    label: "Inbox",
    icon: Inbox,
    color: "text-blue-500",
    description: "아직 정리되지 않은 할 일들",
  },
  TODAY: {
    label: "Today",
    icon: Sun,
    color: "text-yellow-500",
    description: "오늘 집중할 할 일",
  },
  UPCOMING: {
    label: "Upcoming",
    icon: CalendarDays,
    color: "text-green-500",
    description: "예정된 할 일",
  },
  ANYTIME: {
    label: "Anytime",
    icon: Layers,
    color: "text-purple-500",
    description: "언제든지 할 수 있는 할 일",
  },
  SOMEDAY: {
    label: "Someday",
    icon: Star,
    color: "text-slate-400",
    description: "언젠가 할 일",
  },
  COMPLETED: {
    label: "Logbook",
    icon: BookOpen,
    color: "text-slate-400",
    description: "완료된 할 일 아카이브",
  },
};

export function TaskList() {
  const { activeView, openQuickCapture } = useAppStore();
  const { data: tasks, isLoading, isError } = useTasks(activeView as TaskStatus);
  const viewInfo = VIEW_INFO[activeView] ?? VIEW_INFO["INBOX"];
  const Icon = viewInfo.icon;

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 뷰 헤더 */}
      <div className="px-6 pt-6 pb-4 border-b border-stone-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon size={20} className={viewInfo.color} />
            <h2 className="text-xl font-semibold text-stone-800">{viewInfo.label}</h2>
            {tasks && tasks.length > 0 && (
              <span className="text-sm text-stone-400 font-normal">
                {tasks.length}
              </span>
            )}
          </div>

          {/* 할 일 추가 버튼 */}
          {activeView !== "COMPLETED" && (
            <button
              onClick={openQuickCapture}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
              <Plus size={15} />
              <span>추가</span>
            </button>
          )}
        </div>
        <p className="text-sm text-stone-400 mt-0.5">{viewInfo.description}</p>
      </div>

      {/* 할 일 목록 */}
      <div className="flex-1 overflow-y-auto">
        {isLoading && <TaskListSkeleton />}

        {isError && (
          <div className="flex items-center justify-center h-40 text-sm text-red-400">
            할 일을 불러오지 못했습니다.
          </div>
        )}

        {!isLoading && !isError && tasks && (
          <AnimatePresence mode="popLayout">
            {tasks.length === 0 ? (
              <EmptyState view={activeView} onAdd={openQuickCapture} />
            ) : (
              tasks.map((task) => <TaskCard key={task.id} task={task} />)
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

function EmptyState({
  view,
  onAdd,
}: {
  view: TaskStatus | "ALL";
  onAdd: () => void;
}) {
  const messages: Partial<Record<TaskStatus | "ALL", string>> = {
    INBOX: "할 일을 추가해서 시작해보세요",
    TODAY: "오늘 할 일이 없어요. 여유로운 하루네요!",
    UPCOMING: "예정된 할 일이 없어요",
    ANYTIME: "언제든지 할 할 일을 추가해보세요",
    SOMEDAY: "나중에 하고 싶은 것들을 모아두세요",
    COMPLETED: "아직 완료된 할 일이 없어요",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center h-48 gap-3"
    >
      <p className="text-sm text-stone-400">{messages[view] ?? "할 일이 없어요"}</p>
      {view !== "COMPLETED" && (
        <button
          onClick={onAdd}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 text-sm text-blue-600",
            "hover:bg-blue-50 rounded-lg transition-colors"
          )}
        >
          <Plus size={14} />할 일 추가
        </button>
      )}
    </motion.div>
  );
}

function TaskListSkeleton() {
  return (
    <div className="divide-y divide-stone-100">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3">
          <div className="w-5 h-5 rounded-full bg-stone-100 animate-pulse shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div
              className="h-3.5 bg-stone-100 rounded animate-pulse"
              style={{ width: `${60 + (i % 3) * 15}%` }}
            />
            <div className="h-3 bg-stone-50 rounded animate-pulse w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
}
