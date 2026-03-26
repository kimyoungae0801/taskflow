import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Task, TaskStatus, CreateTaskInput, UpdateTaskInput } from "@/types/task";

// 쿼리 키 상수
export const TASK_KEYS = {
  all: ["tasks"] as const,
  byStatus: (status: TaskStatus | "ALL") => ["tasks", status] as const,
  detail: (id: string) => ["tasks", "detail", id] as const,
  search: (q: string) => ["tasks", "search", q] as const,
};

// API 호출 함수
async function fetchTasks(status?: TaskStatus | "ALL"): Promise<Task[]> {
  const url =
    status && status !== "ALL"
      ? `/api/tasks?status=${status}`
      : `/api/tasks`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("할 일 목록을 불러오지 못했습니다.");
  return res.json();
}

async function fetchTaskById(id: string): Promise<Task> {
  const res = await fetch(`/api/tasks/${id}`);
  if (!res.ok) throw new Error("할 일을 불러오지 못했습니다.");
  return res.json();
}

async function createTask(input: CreateTaskInput): Promise<Task> {
  const res = await fetch("/api/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error("할 일을 생성하지 못했습니다.");
  return res.json();
}

async function updateTask(id: string, input: UpdateTaskInput): Promise<Task> {
  const res = await fetch(`/api/tasks/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error("할 일을 수정하지 못했습니다.");
  return res.json();
}

async function deleteTask(id: string): Promise<void> {
  const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("할 일을 삭제하지 못했습니다.");
}

// 커스텀 훅
export function useTasks(status?: TaskStatus | "ALL") {
  return useQuery({
    queryKey: TASK_KEYS.byStatus(status ?? "ALL"),
    queryFn: () => fetchTasks(status),
  });
}

export function useTask(id: string | null) {
  return useQuery({
    queryKey: TASK_KEYS.detail(id ?? ""),
    queryFn: () => fetchTaskById(id!),
    enabled: !!id,
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      // 모든 태스크 목록 캐시 무효화
      queryClient.invalidateQueries({ queryKey: TASK_KEYS.all });
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) =>
      updateTask(id, input),
    onSuccess: (updatedTask) => {
      queryClient.invalidateQueries({ queryKey: TASK_KEYS.all });
      queryClient.setQueryData(TASK_KEYS.detail(updatedTask.id), updatedTask);
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TASK_KEYS.all });
    },
  });
}

export function useCompleteTask() {
  const { mutate: updateTask } = useUpdateTask();

  return {
    completeTask: (id: string) =>
      updateTask({
        id,
        input: { status: "COMPLETED", completedAt: new Date().toISOString() },
      }),
    uncompleteTask: (id: string) =>
      updateTask({
        id,
        input: { status: "INBOX", completedAt: null },
      }),
  };
}
