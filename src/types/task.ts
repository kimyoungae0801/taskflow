// TaskFlow 공통 타입 정의

export type TaskStatus =
  | "INBOX"
  | "TODAY"
  | "UPCOMING"
  | "ANYTIME"
  | "SOMEDAY"
  | "COMPLETED";

export type RepeatType = "NONE" | "DAILY" | "WEEKLY" | "MONTHLY" | "CUSTOM";

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface CheckItem {
  id: string;
  title: string;
  isCompleted: boolean;
  order: number;
  taskId: string;
}

export interface Task {
  id: string;
  title: string;
  notes: string | null;
  status: TaskStatus;
  order: number;
  startDate: string | null;
  dueDate: string | null;
  completedAt: string | null;
  repeat: RepeatType;
  repeatRule: string | null;
  createdAt: string;
  updatedAt: string;
  projectId: string | null;
  tags: Array<{ tag: Tag }>;
  checkItems: CheckItem[];
}

export interface Area {
  id: string;
  name: string;
  color: string;
  order: number;
}

export interface Project {
  id: string;
  name: string;
  color: string;
  notes: string | null;
  order: number;
  isCompleted: boolean;
  areaId: string | null;
}

// API 요청/응답 타입
export interface CreateTaskInput {
  title: string;
  notes?: string;
  status?: TaskStatus;
  startDate?: string | null;
  dueDate?: string | null;
  repeat?: RepeatType;
  projectId?: string | null;
  tags?: string[]; // 태그 이름 배열
}

export interface UpdateTaskInput extends Partial<CreateTaskInput> {
  order?: number;
  completedAt?: string | null;
}
