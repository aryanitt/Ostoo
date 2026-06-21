export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
}

export interface Workspace {
  id: string;
  name: string;
  description: string;
  memberCount: number;
}

export interface Column {
  id: string;
  name: string;
}

export interface Board {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  columns: Column[];
}

export type TaskPriority = "Low" | "Medium" | "High";

export interface Task {
  id: string;
  boardId: string;
  title: string;
  description: string;
  status: string; // Column ID
  priority: TaskPriority;
  assignee: string;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export type ActivityActionType = "CREATE" | "UPDATE" | "DELETE" | "MOVE";

export interface Activity {
  id: string;
  workspaceId: string;
  boardId?: string;
  userName: string;
  actionType: ActivityActionType;
  taskTitle: string;
  details: string; // e.g. "Todo → In Progress" or "Created task"
  timestamp: string; // ISO string
}

export interface AuthSession {
  token: string;
  user: User;
  expiresAt: string; // ISO String
}
