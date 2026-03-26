"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { useTasks } from "@/hooks/useTasks";
import { Task } from "@/types/task";
import { Search, X, AlignLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

export function SearchModal() {
  const { isSearchOpen, closeSearch, setSelectedTask } = useAppStore();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // 검색 결과 (간단히 클라이언트 필터링)
  const { data: allTasks } = useTasks("ALL");

  const filtered: Task[] = query.trim()
    ? (allTasks ?? []).filter(
        (t) =>
          t.title.toLowerCase().includes(query.toLowerCase()) ||
          t.notes?.toLowerCase().includes(query.toLowerCase()) ||
          t.tags.some((tt) =>
            tt.tag.name.toLowerCase().includes(query.toLowerCase())
          )
      )
    : [];

  useEffect(() => {
    if (isSearchOpen) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isSearchOpen]);

  const handleSelect = (task: Task) => {
    setSelectedTask(task);
    closeSearch();
  };

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={closeSearch}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="fixed top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-lg"
          >
            <div className="bg-white rounded-2xl shadow-2xl shadow-black/10 border border-stone-200 overflow-hidden">
              {/* 검색 입력 */}
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-stone-100">
                <Search size={16} className="text-stone-400 shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="할 일 검색..."
                  className="flex-1 text-sm text-stone-700 bg-transparent border-0 focus:outline-none placeholder:text-stone-300"
                />
                {query && (
                  <button
                    onClick={() => setQuery("")}
                    className="p-0.5 text-stone-300 hover:text-stone-500"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* 검색 결과 */}
              <div className="max-h-72 overflow-y-auto">
                {query.trim() && filtered.length === 0 && (
                  <div className="flex items-center justify-center h-20 text-sm text-stone-400">
                    검색 결과가 없어요
                  </div>
                )}

                {filtered.map((task) => (
                  <button
                    key={task.id}
                    onClick={() => handleSelect(task)}
                    className="w-full flex items-start gap-3 px-4 py-3 hover:bg-stone-50 transition-colors text-left"
                  >
                    <div
                      className={cn(
                        "mt-0.5 w-4 h-4 rounded-full border-2 shrink-0",
                        task.status === "COMPLETED"
                          ? "bg-blue-500 border-blue-500"
                          : "border-stone-300"
                      )}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-stone-700 truncate">{task.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-stone-400">{task.status}</span>
                        {task.dueDate && (
                          <span className="text-xs text-stone-400">
                            {format(new Date(task.dueDate), "M월 d일", { locale: ko })}
                          </span>
                        )}
                        {task.notes && (
                          <AlignLeft size={10} className="text-stone-300" />
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {!query && (
                <div className="px-4 py-3 text-xs text-stone-400 text-center">
                  검색어를 입력하세요
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
