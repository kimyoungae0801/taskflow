"use client";

import { motion } from "framer-motion";
import { Task } from "@/types/task";
import { useCompleteTask } from "@/hooks/useTasks";
import { useAppStore } from "@/store/useAppStore";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { format, isToday, isTomorrow, isPast } from "date-fns";
import { ko } from "date-fns/locale";
import { CalendarDays, AlignLeft, ListChecks } from "lucide-react";

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
  const { completeTask } = useCompleteTask();
  const { setSelectedTask, selectedTask } = useAppStore();
  const isSelected = selectedTask?.id === task.id;
  const isCompleted = task.status === "COMPLETED";

  // 마감일 포맷팅
  const getDueDateLabel = (dueDate: string | null) => {
    if (!dueDate) return null;
    const date = new Date(dueDate);
    if (isToday(date)) return "오늘";
    if (isTomorrow(date)) return "내일";
    return format(date, "M월 d일", { locale: ko });
  };

  const dueDateLabel = getDueDateLabel(task.dueDate);
  const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && !isCompleted && !isToday(new Date(task.dueDate));

  // 체크리스트 완료 비율
  const totalCheck = task.checkItems.length;
  const doneCheck = task.checkItems.filter((c) => c.isCompleted).length;

  const handleComplete = (e: React.MouseEvent) => {
    e.stopPropagation();
    completeTask(task.id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.15 }}
      onClick={() => setSelectedTask(task)}
      className={cn(
        "group flex items-start gap-3 px-4 py-3 cursor-pointer border-b border-stone-100 hover:bg-stone-50 transition-colors",
        isSelected && "bg-blue-50/60 border-b-blue-100",
        isCompleted && "opacity-50"
      )}
    >
      {/* 완료 체크 버튼 */}
      <button
        onClick={handleComplete}
        className={cn(
          "mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all",
          isCompleted
            ? "bg-blue-500 border-blue-500"
            : "border-stone-300 hover:border-blue-400"
        )}
      >
        {isCompleted && (
          <motion.svg
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            width="10"
            height="10"
            viewBox="0 0 10 10"
            fill="none"
          >
            <path
              d="M2 5l2.5 2.5L8 3"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.svg>
        )}
      </button>

      {/* 할 일 내용 */}
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "text-sm text-stone-800 leading-snug truncate",
            isCompleted && "line-through text-stone-400"
          )}
        >
          {task.title}
        </p>

        {/* 메타 정보 (메모, 체크리스트, 태그, 마감일) */}
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          {/* 메모 아이콘 */}
          {task.notes && (
            <AlignLeft size={11} className="text-stone-300" />
          )}

          {/* 체크리스트 진행 */}
          {totalCheck > 0 && (
            <span className="flex items-center gap-1 text-xs text-stone-400">
              <ListChecks size={11} />
              {doneCheck}/{totalCheck}
            </span>
          )}

          {/* 마감일 */}
          {dueDateLabel && (
            <span
              className={cn(
                "flex items-center gap-1 text-xs",
                isOverdue ? "text-red-500" : "text-stone-400"
              )}
            >
              <CalendarDays size={11} />
              {dueDateLabel}
            </span>
          )}

          {/* 태그 */}
          {task.tags.slice(0, 2).map(({ tag }) => (
            <Badge
              key={tag.id}
              variant="secondary"
              className="text-xs px-1.5 py-0 h-4 bg-stone-100 text-stone-500 hover:bg-stone-100"
            >
              {tag.name}
            </Badge>
          ))}
          {task.tags.length > 2 && (
            <span className="text-xs text-stone-400">+{task.tags.length - 2}</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
