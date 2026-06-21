# WorkspaceFlow - Multi-Workspace Kanban Board App

WorkspaceFlow is a production-quality, multi-workspace SaaS application designed for team collaboration, task planning, and project scheduling. It integrates drag-and-drop Kanban layouts, custom column additions, a dynamic real-time activity feed, keyboard shortcuts, a Command Palette, and read-only public board views optimized for search engines.

---

## 🛠️ Tech Stack & Dependencies

*   **Framework**: Next.js 16 (App Router)
*   **Language**: TypeScript
*   **Styling**: Tailwind CSS v4 (supporting native variables-based HSL themes and smooth dark-mode transitions)
*   **State Management**:
    *   **Zustand**: Manages persistent client-side states (Auth Session, selected Workspace context, dark-mode themes, active filters, UI sidebar toggles, and DnD undo movement transaction stack).
    *   **TanStack Query (React Query) + Axios**: Syncs server state, manages caching, handles automatic invalidation, and executes pointer/keyboard optimistic updates.
*   **Drag & Drop**: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` for vertical card list sorting and column-hopping drag overlay visuals.
*   **Form Control**: Custom inputs, selectors, and textareas.
*   **Icons**: `lucide-react`

---

## 📁 Folder Structure

```
src/
├── app/                        # Next.js App Router route segments
│   ├── (auth)/                 # Authentication routes group
│   │   └── login/              # Login credentials view
│   ├── (dashboard)/            # Auth-protected workspaces & board views
│   │   ├── board/[id]/         # Active Kanban board view
│   │   └── workspaces/         # Workspace dashboard & workspace listing table
│   ├── public/                 # Public read-only routes group
│   │   └── board/[id]/         # Public SEO-friendly board view
│   ├── layout.tsx              # Root HTML wrapper
│   └── page.tsx                # Automatic auth index router redirect
├── components/                 # Reusable feature & layout components
│   ├── ui/                     # Design System atoms (Buttons, Selects, Modals, Card, Skeletons)
│   ├── workspace/              # Workspace switcher combobox dropdown
│   ├── board/                  # Kanban board wrapper & Column containers
│   ├── task/                   # TaskCards, TaskFilters, and details Drawers
│   ├── activity/               # Live activity feeds polling sidebar
│   └── layout/                 # Collapsible sidebars, topbar navigation, command palette
├── store/                      # Zustand state store hook files
│   ├── useAuthStore.ts         # User session logs & expiry validations
│   ├── useWorkspaceStore.ts    # Workspace context triggers
│   └── useUIStore.ts           # Filters, command palette toggle, theme configurations, undo queues
├── services/                   # Backend connectors & adapters
│   ├── db.ts                   # LocalStorage database engine & seeds templates
│   └── api.ts                  # Axios client & Custom Request Adapter router
├── types/                      # Application TypeScript interfaces
└── utils/                      # Helper methods (dates, coordinates parsing)
```

---

## 🏛️ Key Architectural & Engineering Decisions

### 1. State Management Boundary (Zustand vs. TanStack Query)
We enforce a strict separation of concerns for application state:
*   **Zustand (Client State)**: Used only for state that lives *strictly* on the client and does not need database synchronization. Examples: whether the sidebar is collapsed, theme preferences (light/dark), filter queries, open modals, and the transactional undo movement stack. This keeps client-side operations fast, synchronous, and boilerplate-free.
*   **TanStack Query (Server State)**: Used for all data fetched from the API (Workspaces, Boards, Tasks, Activities). It manages loading/error states, query refetch intervals (every 10 seconds for activities), automatic caching, cache invalidation, and optimistic state updates during drag actions.

### 2. Client-Side Mock Database & Custom Axios Adapter
To build a zero-configuration, fully self-contained application, we implemented a custom client-side database engine (`src/services/db.ts`) that persists to `localStorage`.
*   We intercept and handle all requests starting with `/api/` by implementing a **custom Axios Adapter** (`src/services/api.ts`).
*   The adapter parses paths and body structures, queries the mock database, and resolves with standard Axios response structures (`{ data, status, headers }`) after a **400ms network delay simulation**. This gives a realistic loading experience, triggering skeletons and spinners.

### 3. Drag and Drop with Dedicated Grips
We used `@dnd-kit` to implement a smooth, accessible Kanban drag interface.
*   To prevent click events (like opening the task drawer) from colliding with drag triggers, we separated listeners.
*   Each card renders a dedicated **grip handler handle icon** (`GripVertical`). Drag listeners are attached *only* to this icon, while the card container is clickable. This avoids sensor lag and ensures touch events work reliably.

### 4. Dynamic SEO Metadata & Schema.org JSON-LD
Public boards (`/public/board/[id]`) are crawlable by search engine bots and render preview embeds on WhatsApp, Slack, LinkedIn, and Discord.
*   **Dynamic Metadata**: The server component file `/public/board/[id]/page.tsx` exports `generateMetadata` which compiles OpenGraph headers, Twitter card formats, and custom titles based on the board parameter.
*   **JSON-LD**: We inject structured data in a script tag (`application/ld+json`) describing the page as a Project template. This allows Google and other search engines to index the board efficiently.

---

## 🔄 Optimistic Updates & Undo Queue Flow

1.  **Dnd Drag Event**: The user starts dragging. A floating card replica is shown in a `DragOverlay`.
2.  **Over Column**: The card is dragged to a new column. We update the local `tasks` hook state in the client to provide smooth 60fps transitions.
3.  **Drop (DragEnd)**:
    *   We query the previous status of the task. If it changed, we push a movement transaction `{ taskId, fromStatus, toStatus }` onto the Zustand `undoStack`.
    *   We execute the TanStack Query `mutate` method.
    *   **OnMutate (Optimistic Update)**: We immediately update the Query Client board details cache with the new column status.
    *   **OnError (Rollback)**: If the backend fails (e.g. database save error), we automatically restore the board details cache to the snapshot saved before mutating.
4.  **Undo Action**: Clicking "Undo" pops the latest movement transaction from the Zustand stack and fires a patch request moving the card back to `fromStatus`, triggering the same optimistic flow.

---

## 🎨 Design System & Micro-animations

*   **Base Styling**: Built with Tailwind CSS v4 HSL custom variables.
*   **Dark Mode**: Handled using a class toggler `.dark` on `document.documentElement` and matching `style.colorScheme` indicators, giving a charcoal aesthetic with violet highlights.
*   **Micro-animations**:
    *   Cards scale up slightly (`scale-102`) and rotate (`rotate-2`) during drag overlays.
    *   Modals slide and scale up (`animate-scale-up`) with dark backdrop blur overlays.
    *   Activity logs slide in and out smoothly on feed syncs.
