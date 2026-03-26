"use client";

import { motion } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { TaskStatus } from "@/types/task";
import {
  Inbox,
  Sun,
  CalendarDays,
  Layers,
  Star,
  BookOpen,
  Search,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
// 스마트 리스트 뷰 정의
const SMART_VIEWS: Array<{
  id: TaskStatus | "ALL";
  label: string;
  icon: React.ElementType;
  color: string;
}> = [
  { id: "INBOX", label: "Inbox", icon: Inbox, color: "text-blue-500" },
  { id: "TODAY", label: "Today", icon: Sun, color: "text-yellow-500" },
  { id: "UPCOMING", label: "Upcoming", icon: CalendarDays, color: "text-green-500" },
  { id: "ANYTIME", label: "Anytime", icon: Layers, color: "text-purple-500" },
  { id: "SOMEDAY", label: "Someday", icon: Star, color: "text-slate-400" },
  { id: "COMPLETED", label: "Logbook", icon: BookOpen, color: "text-slate-400" },
];

export function Sidebar() {
  const { activeView, setActiveView, openSearch } = useAppStore();

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="w-56 h-full flex flex-col bg-[#FAFAF9] border-r border-stone-200 py-4 select-none shrink-0"
    >
      {/* 앱 로고 */}
      <div className="px-4 mb-6">
        <h1 className="text-lg font-semibold text-stone-800 tracking-tight">
          TaskFlow
        </h1>
      </div>

      {/* 검색 버튼 */}
      <button
        onClick={openSearch}
        className="mx-3 mb-3 flex items-center gap-2 px-3 py-2 text-sm text-stone-400 bg-white border border-stone-200 rounded-lg hover:border-stone-300 hover:text-stone-600 transition-all"
      >
        <Search size={14} />
        <span>검색...</span>
        <span className="ml-auto text-xs text-stone-300">⌘F</span>
      </button>

      {/* 스마트 리스트 */}
      <nav className="flex-1 px-2">
        <ul className="space-y-0.5">
          {SMART_VIEWS.map((view) => (
            <SidebarItem
              key={view.id}
              view={view}
              isActive={activeView === view.id}
              onClick={() => setActiveView(view.id)}
            />
          ))}
        </ul>
      </nav>

      {/* 하단 설정 */}
      <div className="px-2 mt-auto pt-4 border-t border-stone-200">
        <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-stone-400 rounded-lg hover:bg-stone-100 hover:text-stone-600 transition-all">
          <Settings size={15} />
          <span>설정</span>
        </button>
      </div>
    </motion.aside>
  );
}

function SidebarItem({
  view,
  isActive,
  onClick,
}: {
  view: { id: TaskStatus | "ALL"; label: string; icon: React.ElementType; color: string };
  isActive: boolean;
  onClick: () => void;
}) {
  const Icon = view.icon;

  return (
    <li>
      <button
        onClick={onClick}
        className={cn(
          "w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-all",
          isActive
            ? "bg-white text-stone-800 shadow-sm font-medium"
            : "text-stone-500 hover:bg-white/70 hover:text-stone-700"
        )}
      >
        <Icon size={15} className={isActive ? view.color : "text-stone-400"} />
        <span>{view.label}</span>
      </button>
    </li>
  );
}
