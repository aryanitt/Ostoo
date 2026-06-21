import axios, { AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { db, mockUsers, mockDefaultUser } from "./db";

// Create custom axios instance
export const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json"
  }
});

// Helper to simulate response structure
const createResponse = (
  config: InternalAxiosRequestConfig,
  data: any,
  status = 200,
  statusText = "OK"
): AxiosResponse => {
  return {
    data,
    status,
    statusText,
    headers: {},
    config
  };
};

// Helper to simulate error response
const createErrorResponse = (
  config: InternalAxiosRequestConfig,
  status: number,
  message: string
) => {
  const error = new Error(message) as any;
  error.response = {
    data: { message },
    status,
    statusText: status === 401 ? "Unauthorized" : "Bad Request",
    headers: {},
    config
  };
  return error;
};

// Custom Request Interceptor that mimics the network and mock adapter
// Since Next.js can execute queries on both server and client, and we are using client side DB,
// we override Axios' adapter function to route all requests locally.
api.defaults.adapter = async (config) => {
  const { url, method, data: rawData, params, headers } = config;
  const body = rawData ? JSON.parse(rawData) : null;
  const cleanUrl = url || "";
  const [pathOnly, searchStr] = cleanUrl.split("?");

  // Extract query params from URL if any
  const queryParams: Record<string, string> = { ...params };
  if (searchStr) {
    const searchParams = new URLSearchParams(searchStr);
    searchParams.forEach((value, key) => {
      queryParams[key] = value;
    });
  }

  // Simulate network latency
  await new Promise((resolve) => setTimeout(resolve, 400));

  // Determine current user logged in
  let currentUser = mockDefaultUser.name;
  const authHeader = headers?.Authorization as string;
  if (authHeader) {
    const token = authHeader.replace("Bearer ", "");
    // Simplistic token structure check
    if (token.startsWith("token-")) {
      const email = token.split("-")[1];
      const matched = mockUsers.find((u) => u.email === email);
      if (matched) currentUser = matched.name;
    }
  }

  try {
    // 1. Auth Endpoint
    if (method === "post" && pathOnly === "/auth/login") {
      const { email, password } = body || {};
      if (email === "admin@workspaceflow.com" && password === "password123") {
        const user = mockUsers.find((u) => u.email === email)!;
        const session = {
          token: `token-${email}`,
          user,
          expiresAt: new Date(Date.now() + 86400000).toISOString() // 24 hours
        };
        return createResponse(config, session);
      } else {
        throw createErrorResponse(config, 401, "Invalid email or password. Use: admin@workspaceflow.com / password123");
      }
    }

    // 2. Workspaces Endpoints
    if (method === "get" && pathOnly === "/workspaces") {
      const workspaces = db.getWorkspaces();
      return createResponse(config, workspaces);
    }

    if (method === "post" && pathOnly === "/workspaces") {
      const { name, description } = body || {};
      if (!name) throw createErrorResponse(config, 400, "Workspace name is required");
      const newWs = db.createWorkspace(name, description);
      return createResponse(config, newWs);
    }

    // 3. Boards Endpoints
    if (method === "get" && pathOnly === "/boards") {
      const workspaceId = queryParams?.workspaceId || "";
      const boards = db.getBoards(workspaceId);
      return createResponse(config, boards);
    }

    if (method === "post" && pathOnly === "/boards") {
      const { workspaceId, name, description, columns } = body || {};
      if (!workspaceId || !name) throw createErrorResponse(config, 400, "Workspace ID and board name are required");
      const board = db.createBoard(workspaceId, name, description, columns);
      return createResponse(config, board);
    }

    // Single Board Details + Columns + Tasks
    if (method === "get" && pathOnly.match(/^\/board\/[^/]+$/) && !pathOnly.includes("/columns")) {
      const boardId = pathOnly.split("/board/")[1];
      const board = db.getBoard(boardId);
      if (!board) throw createErrorResponse(config, 404, "Board not found");
      const tasks = db.getTasks(boardId);
      return createResponse(config, { board, tasks });
    }

    // PATCH board columns
    if (method === "patch" && pathOnly.match(/^\/board\/[^/]+\/columns$/)) {
      const boardId = pathOnly.split("/board/")[1].split("/columns")[0];
      const { columns } = body || {};
      if (!columns) throw createErrorResponse(config, 400, "Columns array is required");
      const updated = db.updateBoardColumns(boardId, columns);
      if (!updated) throw createErrorResponse(config, 404, "Board not found");
      return createResponse(config, updated);
    }

    // DELETE a board
    if (method === "delete" && pathOnly.match(/^\/board\/[^/]+$/) && !pathOnly.includes("/columns")) {
      const boardId = pathOnly.split("/board/")[1];
      const success = db.deleteBoard(boardId);
      if (!success) throw createErrorResponse(config, 404, "Board not found");
      return createResponse(config, { success: true });
    }

    // 4. Tasks Endpoints
    if (method === "get" && pathOnly === "/tasks") {
      const workspaceId = queryParams?.workspaceId || "";
      const boards = db.getBoards(workspaceId);
      const allTasks: any[] = [];
      for (const b of boards) {
        allTasks.push(...db.getTasks(b.id));
      }
      return createResponse(config, allTasks);
    }

    if (method === "post" && pathOnly === "/task") {
      const { boardId, title, description, status, priority, assignee, dueDate } = body || {};
      if (!boardId || !title) throw createErrorResponse(config, 400, "Board ID and title are required");
      const task = db.createTask(
        boardId,
        { title, description, status, priority, assignee, dueDate },
        currentUser
      );
      return createResponse(config, task);
    }

    if (method === "patch" && pathOnly.startsWith("/task/")) {
      const taskId = pathOnly.split("/task/")[1];
      const task = db.updateTask(taskId, body, currentUser);
      if (!task) throw createErrorResponse(config, 404, "Task not found");
      return createResponse(config, task);
    }

    if (method === "delete" && pathOnly.startsWith("/task/")) {
      const taskId = pathOnly.split("/task/")[1];
      const success = db.deleteTask(taskId, currentUser);
      if (!success) throw createErrorResponse(config, 404, "Task not found");
      return createResponse(config, { success: true });
    }

    // 5. Public Board Endpoint (read-only, no auth needed)
    if (method === "get" && pathOnly.startsWith("/public/board/")) {
      const boardId = pathOnly.split("/public/board/")[1];
      const board = db.getBoard(boardId);
      if (!board) throw createErrorResponse(config, 404, "Board not found");
      const workspace = db.getWorkspace(board.workspaceId);
      const tasks = db.getTasks(boardId);
      return createResponse(config, { board, workspace, tasks });
    }

    // 6. Activities Feed
    if (method === "get" && pathOnly === "/activities") {
      const workspaceId = queryParams?.workspaceId || "";
      const activities = db.getActivities(workspaceId);
      return createResponse(config, activities);
    }

    throw createErrorResponse(config, 404, `Endpoint ${(method || "GET").toUpperCase()} ${cleanUrl} not found`);
  } catch (error: any) {
    if (error.response) throw error;
    throw createErrorResponse(config, 500, error.message || "Internal server error");
  }
};

// Request Interceptor to dynamically append Auth Token
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const rawAuth = localStorage.getItem("workspaceflow_auth");
    if (rawAuth) {
      try {
        const auth = JSON.parse(rawAuth);
        if (auth?.state?.session?.token) {
          config.headers.Authorization = `Bearer ${auth.state.session.token}`;
        }
      } catch (e) {
        console.error("Auth token extraction error", e);
      }
    }
  }
  return config;
});
