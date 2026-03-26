"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { useUpdateTask, useDeleteTask } from "@/hooks/useTasks";
import { Task, TaskStatus } from "@/types/task";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  X,
  Trash2,
  CalendarDays,
  Hash,
  AlignLeft,
  CheckSquare,
  Plus,
  Inbox,
  Sun,
  Layers,
  Star,
} from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

const STATUS_OPTIONS: Array<{ id: TaskStatus; label: string; icon: React.ElementType }> = [
  { id: "INBOX", label: "Inbox", icon: Inbox },
  { id: "TODAY", label: "Today", icon: Sun },
  { id: "ANYTIME", label: "Anytime", icon: Layers },
  { id: "SOMEDAY", label: "Someday", icon: Star },
];

export function TaskDetail() {
  const { selectedTask, setSelectedTask } = useAppStore();
  const { mutate: updateTask } = useUpdateTask();
  const { mutate: deleteTask } = useDeleteTask();

  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [tagInput, setTagInput] = useState("");

  // 선택된 할 일이 바뀌면 상태 동기화
  useEffect(() => {
    if (selectedTask) {
      setTitle(selectedTask.title);
      setNotes(selectedTask.notes ?? "");
      setTagInput("");
    }
  }, [selectedTask?.id]);

  if (!selectedTask) return null;

  const handleTitleBlur = () => {
    if (title.trim() && title !== selectedTask.title) {
      updateTask({ id: selectedTask.id, input: { title } });
    }
  };

  const handleNotesBlur = () => {
    if (notes !== selectedTask.notes) {
      updateTask({ id: selectedTask.id, input: { notes } });
    }
  };

  const handleStatusChange = (status: TaskStatus) => {
    updateTask({
      id: selectedTask.id,
      input: { status },
    });
    setSelectedTask({ ...selectedTask, status });
  };

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && tagInput.trim()) {
      const newTag = tagInput.trim().replace(/^#/, "");
      const existingTags = selectedTask.tags.map((t) => t.tag.name);
      if (!existingTags.includes(newTag)) {
        updateTask({
          id: selectedTask.id,
          input: { tags: [...existingTags, newTag] },
        });
      }
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagName: string) => {
    const newTags = selectedTask.tags
      .map((t) => t.tag.name)
      .filter((n) => n !== tagName);
    updateTask({ id: selectedTask.id, input: { tags: newTags } });
  };

  const handleDelete = () => {
    deleteTask(selectedTask.id);
    setSelectedTask(null);
  };

  const handleDueDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    updateTask({
      id: selectedTask.id,
      input: { dueDate: value ? new Date(value).toISOString() : null },
    });
  };

  return (
    <AnimatePresence>
      {selectedTask && (
        <motion.aside
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 20, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="w-80 h-full flex flex-col bg-[#FAFAF9] border-l border-stone-200 overflow-y-auto shrink-0"
        >
          {/* 헤더 */}
          <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-stone-100">
            <span className="text-xs text-stone-400">
              {format(new Date(selectedTask.createdAt), "M월 d일 생성", { locale: ko })}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={handleDelete}
                className="p-1.5 text-stone-300 hover:text-red-400 rounded-lg hover:bg-red-50 transition-all"
              >
                <Trash2 size={14} />
              </button>
              <button
                onClick={() => setSelectedTask(null)}
                className="p-1.5 text-stone-300 hover:text-stone-600 rounded-lg hover:bg-stone-100 transition-all"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* 제목 */}
          <div className="px-4 pt-4">
            <textarea
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleTitleBlur}
              rows={2}
              className="w-full text-base font-medium text-stone-800 bg-transparent border-0 resize-none focus:outline-none placeholder:text-stone-300 leading-snug"
              placeholder="할 일 제목"
            />
          </div>

          {/* 상태 선택 */}
          <div className="px-4 py-3">
            <p className="text-xs text-stone-400 mb-2">분류</p>
            <div className="flex flex-wrap gap-1.5">
              {STATUS_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const isActive = selectedTask.status === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleStatusChange(opt.id)}
                    className={cn(
                      "flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg transition-all border",
                      isActive
                        ? "bg-white text-stone-700 border-stone-300 shadow-sm font-medium"
                        : "text-stone-400 border-transparent hover:border-stone-200 hover:text-stone-600"
                    )}
                  >
                    <Icon size={11} />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 마감일 */}
          <div className="px-4 py-3 border-t border-stone-100">
            <div className="flex items-center gap-2 text-xs text-stone-400 mb-2">
              <CalendarDays size={12} />
              <span>마감일</span>
            </div>
            <input
              type="date"
              defaultValue={
                selectedTask.dueDate
                  ? format(new Date(selectedTask.dueDate), "yyyy-MM-dd")
                  : ""
              }
              onChange={handleDueDateChange}
              className="text-sm text-stone-600 bg-transparent border-0 focus:outline-none w-full cursor-pointer"
            />
          </div>

          {/* 메모 */}
          <div className="px-4 py-3 border-t border-stone-100 flex-1">
            <div className="flex items-center gap-2 text-xs text-stone-400 mb-2">
              <AlignLeft size={12} />
              <span>메모</span>
            </div>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={handleNotesBlur}
              placeholder="메모 추가..."
              className="border-0 shadow-none resize-none text-sm text-stone-600 placeholder:text-stone-300 focus-visible:ring-0 bg-transparent px-0 min-h-[100px]"
            />
          </div>

          {/* 태그 */}
          <div className="px-4 py-3 border-t border-stone-100">
            <div className="flex items-center gap-2 text-xs text-stone-400 mb-2">
              <Hash size={12} />
              <span>태그</span>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {selectedTask.tags.map(({ tag }) => (
                <Badge
                  key={tag.id}
                  variant="secondary"
                  className="text-xs bg-stone-100 text-stone-500 gap-1 pr-1 cursor-default"
                >
                  {tag.name}
                  <button
                    onClick={() => handleRemoveTag(tag.name)}
                    className="hover:text-red-400 transition-colors"
                  >
                    <X size={10} />
                  </button>
                </Badge>
              ))}
            </div>
            <input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              placeholder="태그 추가 (Enter)"
              className="text-sm text-stone-600 bg-transparent border-0 focus:outline-none w-full placeholder:text-stone-300"
            />
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
