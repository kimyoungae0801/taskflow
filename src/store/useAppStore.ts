import { create } from "zustand";
import { Task, TaskStatus } from "@/types/task";

interface AppState {
  // 현재 선택된 뷰
  activeView: TaskStatus | "ALL";
  setActiveView: (view: TaskStatus | "ALL") => void;

  // 선택된 할 일 (디테일 패널)
  selectedTaskId: string | null;
  setSelectedTaskId: (id: string | null) => void;
  selectedTask: Task | null;
  setSelectedTask: (task: Task | null) => void;

  // Quick Capture 모달
  isQuickCaptureOpen: boolean;
  openQuickCapture: () => void;
  closeQuickCapture: () => void;

  // 검색
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;

  // 사이드바 열림 여부
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeView: "INBOX",
  setActiveView: (view) => set({ activeView: view, selectedTaskId: null, selectedTask: null }),

  selectedTaskId: null,
  setSelectedTaskId: (id) => set({ selectedTaskId: id }),
  selectedTask: null,
  setSelectedTask: (task) => set({ selectedTask: task }),

  isQuickCaptureOpen: false,
  openQuickCapture: () => set({ isQuickCaptureOpen: true }),
  closeQuickCapture: () => set({ isQuickCaptureOpen: false }),

  searchQuery: "",
  setSearchQuery: (q) => set({ searchQuery: q }),
  isSearchOpen: false,
  openSearch: () => set({ isSearchOpen: true }),
  closeSearch: () => set({ isSearchOpen: false, searchQuery: "" }),

  isSidebarOpen: true,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
}));
