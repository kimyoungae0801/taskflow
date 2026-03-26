"use client";

import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { TaskList } from "@/components/tasks/TaskList";
import { TaskDetail } from "@/components/tasks/TaskDetail";
import { QuickCapture } from "@/components/tasks/QuickCapture";
import { SearchModal } from "@/components/search/SearchModal";
import { useAppStore } from "@/store/useAppStore";

export function AppLayout() {
  // 전역 키보드 단축키 활성화
  useKeyboardShortcuts();

  const { selectedTask } = useAppStore();

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      {/* 좌측 사이드바 */}
      <Sidebar />

      {/* 중앙 콘텐츠: 할 일 목록 */}
      <main className="flex-1 overflow-hidden">
        <TaskList />
      </main>

      {/* 우측 디테일 패널 */}
      {selectedTask && <TaskDetail />}

      {/* 모달: Quick Capture */}
      <QuickCapture />

      {/* 모달: 검색 */}
      <SearchModal />
    </div>
  );
}
