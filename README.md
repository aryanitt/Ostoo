# WorkspaceFlow — Kanban & Compliance Dashboard

WorkspaceFlow is a production-grade, multi-workspace SaaS application designed for team collaboration, task planning, and project scheduling. Built with clinical, minimalist aesthetics for the **Osto** design ecosystem, it provides zero-configuration mock databases and fully optimized layouts.

---

## ✨ Features & Core Capabilities

*   **Premium Kanban Interface**: Full task-card drag-and-drop vertical list sorting and column-hopping, supported by TanStack Query optimistic client updates and an undo transaction state stack.
*   **Polished Edit Details Drawer**: A custom metadata grid containing:
    *   *Interactive Dropdowns*: Inline status color dots, stylized high-contrast priority tags, and automatic avatar bubble initials (e.g. `"Aryan gupta"` $\rightarrow$ `"AG"`).
    *   *Activity Audit Trail*: A vertical timeline node trace tracking all task moves, creation, details edits, and deletion events.
*   **Osto Theme System**: Clean light-mode default with accessible HSL variable dark-mode overrides and smooth cubic-bezier transitions (`cubic-bezier(0.16, 1, 0.3, 1)`).
*   **Command Palette (`Ctrl + K`)**: Instant workspace, board, and action navigation using keyboard shortcuts.
*   **SEO & Share Optimization**: Prerendered public read-only views containing dynamic meta tags and Schema.org JSON-LD structures for search bots.

---

## 🛠️ Tech Stack

*   **Frontend**: Next.js 16 (App Router) & React 19
*   **Styling**: Tailwind CSS v4 (with custom postcss variables)
*   **State**: Zustand (Client session & layout) & TanStack Query v5 (Optimistic mutations & Refetch polling)
*   **Drag & Drop**: `@dnd-kit/core` & `@dnd-kit/sortable`
*   **Services**: Axios custom client adapter parsing mock localStorage databases

---

## 📂 Project Structure

```
src/
├── app/                        # Next.js App Router routes
│   ├── (auth)/                 # Login views
│   ├── (dashboard)/            # Authenticated boards & workspaces views
│   └── public/                 # Public read-only board views (SEO optimized)
├── components/                 # React UI components
│   ├── ui/                     # Design system atoms (Button, Select, Card, Modal)
│   ├── board/                  # KanbanBoard & Columns layouts
│   ├── task/                   # TaskCard & TaskDrawer forms
│   └── layout/                 # Sidebar, Topbar, & Command Palette
├── services/                   # Backend simulator layer
│   ├── db.ts                   # localStorage DB & Indian team seed templates
│   └── api.ts                  # Axios adapter simulating 400ms network delay
├── store/                      # Zustand state store hooks
└── types/                      # TypeScript definitions
```

---

## 🚀 Total CLI Commands Reference

Here are all the commands you need to install, run, build, test, and deploy the project:

### 1. Setup & Installation
Install all project dependencies:
```bash
npm install
```

### 2. Development Server
Run the local hot-reloading development server:
```bash
npm run dev
```
*   **URL**: `http://localhost:3000`
*   **Credentials**:
    *   *Email Address*: `admin@workspaceflow.com`
    *   *Password*: `password123`

### 3. Production Build
Compile and optimize the project for production deployment (runs TypeScript verification and static page optimizations):
```bash
npm run build
```

### 4. Run Production Server
Start the local server using the compiled production build:
```bash
npm run start
```

### 5. Code Quality (Linting)
Run ESLint check to scan for formatting or code quality errors:
```bash
npm run lint
```

### 6. Git Setup (Incremental Push)
Initialize Git, stage files, commit changes, and push to GitHub:
```bash
# Initialize
git init

# Link GitHub Remote
git remote add origin https://github.com/aryanitt/Ostoo.git

# Stage and Commit
git add .
git commit -m "Initialize project structure and deploy clinical Osto Kanban board"

# Push to Main branch
git branch -M main
git push -u origin main -f
```

### 7. Vercel CLI Deployment
Deploy the project instantly to Vercel via CLI:
```bash
# Login to Vercel
npx vercel login

# Trigger deploy build
npx vercel
```
