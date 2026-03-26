"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { useCreateTask } from "@/hooks/useTasks";
import { TaskStatus } from "@/types/task";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { X, Hash, CalendarDays, Inbox, Sun, Layers } from "lucide-react";

// 자연어 날짜 파싱 (간단 버전)
function parseNaturalDate(text: string): Date | null {
  const now = new Date();
  const lower = text.toLowerCase().trim();

  if (lower === "오늘" || lower === "today") return now;

  if (lower === "내일" || lower === "tomorrow") {
    const d = new Date(now);
    d.setDate(d.getDate() + 1);
    return d;
  }

  if (lower === "모레") {
    const d = new Date(now);
    d.setDate(d.getDate() + 2);
    return d;
  }

  // "N일 후" 패턴
  const daysLater = lower.match(/(\d+)\s*일\s*후/);
  if (daysLater) {
    const d = new Date(now);
    d.setDate(d.getDate() + parseInt(daysLater[1]));
    return d;
  }

  // "M월 D일" 패턴
  const monthDay = lower.match(/(\d+)월\s*(\d+)일/);
  if (monthDay) {
    const d = new Date(now);
    d.setMonth(parseInt(monthDay[1]) - 1);
    d.setDate(parseInt(monthDay[2]));
    return d;
  }

  return null;
}

// 제목에서 #태그와 날짜 추출
function parseTitleInput(input: string): {
  title: string;
  tags: string[];
  dueDate: string | null;
} {
  const tags: string[] = [];
  let dueDate: string | null = null;

  // #태그 추출
  const tagPattern = /#(\S+)/g;
  const titleWithoutTags = input.replace(tagPattern, (_, name) => {
    tags.push(name);
    return "";
  });

  // 마감일 키워드 추출 (예: "!오늘", "!내일")
  const datePattern = /!(\S+)/;
  const match = titleWithoutTags.match(datePattern);
  let finalTitle = titleWithoutTags;
  if (match) {
    const parsed = parseNaturalDate(match[1]);
    if (parsed) {
      dueDate = parsed.toISOString();
      finalTitle = titleWithoutTags.replace(match[0], "");
    }
  }

  return {
    title: finalTitle.trim(),
    tags,
    dueDate,
  };
}

const STATUS_OPTIONS: Array<{ id: TaskStatus; label: string; icon: React.ElementType }> = [
  { id: "INBOX", label: "Inbox", icon: Inbox },
  { id: "TODAY", label: "Today", icon: Sun },
  { id: "ANYTIME", label: "Anytime", icon: Layers },
];

export function QuickCapture() {
  const { isQuickCaptureOpen, closeQuickCapture, activeView } = useAppStore();
  const { mutate: createTask, isPending } = useCreateTask();

  const [inputValue, setInputValue] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<TaskStatus>("INBOX");
  const inputRef = useRef<HTMLInputElement>(null);

  // 현재 활성 뷰를 기본 상태로 설정
  useEffect(() => {
    if (isQuickCaptureOpen) {
      const validStatuses: TaskStatus[] = ["INBOX", "TODAY", "ANYTIME", "SOMEDAY"];
      setSelectedStatus(
        validStatuses.includes(activeView as TaskStatus)
          ? (activeView as TaskStatus)
          : "INBOX"
      );
      setInputValue("");
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isQuickCaptureOpen, activeView]);

  // ESC 키로 닫기
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeQuickCapture();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [closeQuickCapture]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const { title, tags, dueDate } = parseTitleInput(inputValue);
    if (!title) return;

    createTask(
      { title, tags, status: selectedStatus, dueDate },
      {
        onSuccess: () => {
          setInputValue("");
          closeQuickCapture();
        },
      }
    );
  };

  // 입력값 미리보기 파싱
  const preview = parseTitleInput(inputValue);

  return (
    <AnimatePresence>
      {isQuickCaptureOpen && (
        <>
          {/* 배경 오버레이 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={closeQuickCapture}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          />

          {/* 모달 */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="fixed top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-lg"
          >
            <div className="bg-white rounded-2xl shadow-2xl shadow-black/10 border border-stone-200 overflow-hidden">
              <form onSubmit={handleSubmit}>
                {/* 입력창 */}
                <div className="px-4 pt-4 pb-3">
                  <Input
                    ref={inputRef}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="할 일 추가... (#태그, !날짜 사용 가능)"
                    className="border-0 shadow-none text-base placeholder:text-stone-300 focus-visible:ring-0 px-0 h-auto py-1"
                    disabled={isPending}
                  />

                  {/* 태그/날짜 미리보기 */}
                  {(preview.tags.length > 0 || preview.dueDate) && (
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {preview.tags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="text-xs gap-1 bg-stone-100"
                        >
                          <Hash size={10} />
                          {tag}
                        </Badge>
                      ))}
                      {preview.dueDate && (
                        <Badge
                          variant="secondary"
                          className="text-xs gap-1 bg-blue-50 text-blue-600"
                        >
                          <CalendarDays size={10} />
                          {new Date(preview.dueDate).toLocaleDateString("ko-KR", {
                            month: "long",
                            day: "numeric",
                          })}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>

                {/* 하단 옵션바 */}
                <div className="flex items-center justify-between px-4 py-3 bg-stone-50 border-t border-stone-100">
                  {/* 상태 선택 */}
                  <div className="flex items-center gap-1">
                    {STATUS_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedStatus(opt.id)}
                          className={cn(
                            "flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg transition-all",
                            selectedStatus === opt.id
                              ? "bg-white shadow-sm text-stone-700 font-medium"
                              : "text-stone-400 hover:text-stone-600"
                          )}
                        >
                          <Icon size={12} />
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* 제출/닫기 버튼 */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={closeQuickCapture}
                      className="p-1.5 text-stone-400 hover:text-stone-600 rounded-lg hover:bg-stone-200 transition-all"
                    >
                      <X size={14} />
                    </button>
                    <button
                      type="submit"
                      disabled={!inputValue.trim() || isPending}
                      className={cn(
                        "px-3 py-1.5 text-xs font-medium rounded-lg transition-all",
                        inputValue.trim()
                          ? "bg-blue-600 text-white hover:bg-blue-700"
                          : "bg-stone-100 text-stone-400 cursor-not-allowed"
                      )}
                    >
                      {isPending ? "추가 중..." : "추가"}
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* 힌트 텍스트 */}
            <p className="text-center text-xs text-white/70 mt-2">
              Enter로 추가 · ESC로 닫기 · #태그 · !날짜
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
