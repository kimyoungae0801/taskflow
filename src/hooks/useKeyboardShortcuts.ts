"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";

// 전역 키보드 단축키 등록
export function useKeyboardShortcuts() {
  const {
    openQuickCapture,
    isQuickCaptureOpen,
    openSearch,
    isSearchOpen,
    closeSearch,
  } = useAppStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // input/textarea에 포커스가 있으면 단축키 무시
      const target = e.target as HTMLElement;
      const isTyping =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.contentEditable === "true";

      // Ctrl+K 또는 Cmd+K: Quick Capture
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        if (!isQuickCaptureOpen) openQuickCapture();
        return;
      }

      // Ctrl+F 또는 Cmd+F 또는 /: 검색
      if ((e.ctrlKey || e.metaKey) && e.key === "f") {
        e.preventDefault();
        if (!isSearchOpen) openSearch();
        return;
      }

      if (!isTyping && e.key === "/" && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        if (!isSearchOpen) openSearch();
        return;
      }

      // Q 키: 할 일 빠른 추가 (타이핑 중 아닐 때)
      if (!isTyping && e.key === "q" && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        if (!isQuickCaptureOpen) openQuickCapture();
        return;
      }

      // ESC: 검색 닫기
      if (e.key === "Escape" && isSearchOpen) {
        closeSearch();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isQuickCaptureOpen, isSearchOpen, openQuickCapture, openSearch, closeSearch]);
}
