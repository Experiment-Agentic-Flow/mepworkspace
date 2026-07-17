# Corsa Demo API — Full Specification

## 1. Purpose and Context

### What Is This?

A standalone lightweight API server (separate repo, separate Cursor window) that serves as the **complete backend** for the Corsa fabrication planning prototype during customer beta demos. It replaces two external dependencies:

1. **Trimble Connect** — for 3D model file hosting and download
2. **In-memory mock data** — for projects, work packages, assemblies, and shop structure

### Why?

The Corsa prototype (`fabui-design` in the MEP monorepo) currently uses:

- **In-memory mock data** (TypeScript signals) for projects, work packages, and assemblies — data is lost on every page refresh
- **Trimble Connect API** for 3D model files — requires TC project setup, model uploads, internet, and authentication
- **No persistence** — assemblies created in the 3D viewer during a demo session vanish on refresh

For the customer beta share-out, we need:

- **Persistent data** — assemblies and WPs created during a demo survive refresh and are shareable
- **Controlled models** — bundled `.trb` model files we own, not dependent on TC availability
- **Curated demo dataset** — reproducible starting state with realistic projects, WPs, and pre-created assemblies
- **Reset capability** — restore the curated starting state before each demo session
- **Shared state** — multiple browsers/testers see the same data

### Architecture

```
┌─────────────────────────┐         HTTP          ┌─────────────────────────────┐
│   fabui-design          │◄──────────────────────►│   corsa-demo-api            │
│   (Angular prototype)   │   REST JSON + files    │   (Express + SQLite)        │
│                         │                        │                             │
│   Connects via          │                        │   /api/projects             │
│   environment.demoApiUrl│                        │   /api/work-packages        │
│                         │                        │   /api/assemblies           │
│                         │                        │   /api/workshops            │
│                         │                        │   /api/models/:file (static)│
│                         │                        │   /api/reset                │
└─────────────────────────┘                        └─────────────────────────────┘
                                                          │
                                                          ▼
                                                   ┌─────────────┐
                                                   │  SQLite DB   │
                                                   │  demo.db     │
                                                   └─────────────┘
                                                   ┌─────────────┐
                                                   │  /models/    │
                                                   │  *.trb files │
                                                   └─────────────┘
```

---

## 2. Tech Stack

| Layer       | Choice                                        | Rationale                                              |
| ----------- | --------------------------------------------- | ------------------------------------------------------ |
| Runtime     | **Node.js 20+**                               | Standard, available everywhere                         |
| Framework   | **Express** or **Fastify**                    | Minimal, well-known, fast to set up                    |
| Database    | **SQLite** via `better-sqlite3`               | Zero-config, single-file DB, no server needed          |
| Model files | Static file serving from `/models/` directory | Express `express.static` or equivalent                 |
| CORS        | `cors` package                                | Allow the prototype (different origin) to call the API |
| Language    | **TypeScript**                                | Match the prototype codebase, type safety              |

### Project Structure

```
corsa-demo-api/
├── src/
│   ├── index.ts              # Entry point, Express setup, CORS, routes
│   ├── db.ts                 # SQLite connection, schema creation, seed logic
│   ├── routes/
│   │   ├── projects.ts       # Project CRUD endpoints
│   │   ├── work-packages.ts  # Work package CRUD endpoints
│   │   ├── assemblies.ts     # Assembly CRUD endpoints
│   │   ├── workshops.ts      # Workshop/work area read endpoints
│   │   └── admin.ts          # Reset, seed, status endpoints
│   ├── models/               # TypeScript interfaces (mirroring prototype types)
│   │   ├── project.ts
│   │   ├── work-package.ts
│   │   ├── assembly.ts
│   │   └── workshop.ts
│   └── seed/
│       ├── seed.ts           # Seed data insertion logic
│       ├── projects.json     # Curated demo projects
│       ├── work-packages.json # Curated demo WPs
│       ├── assemblies.json   # Pre-created assemblies with real element IDs
│       └── workshops.json    # Default workshop/work area structure
├── models/                   # 3D model .trb files (Git LFS or .gitignore'd)
│   ├── hero-project-piping.trb
│   └── secondary-project-hvac.trb
├── package.json
├── tsconfig.json
└── README.md
```

---

## 3. Data Models

These interfaces mirror what the Angular prototype expects. The API must return data in these shapes.

### 3.1 Project

The prototype uses two `Project` shapes — a "full" shared model and a "slim" work-packages model. The API should store the full model and return it; the prototype maps to the slim shape as needed.

```typescript
// Full project (what the API stores and returns)
interface Project {
  id: string; // e.g., "PROJ-001"
  name: string;
  slug?: string; // URL-friendly identifier
  prefix?: string; // WP numbering prefix
  sequence?: string;
  number?: string;
  company?: string;
  projectPhoto?: string;
  assignedShop?: string;
  startDate: string; // ISO date string
  endDate?: string;
  trimbleConnectProjectId?: string; // Legacy TC link (unused in demo mode)
  trimbleConnectProjectName?: string;
  location: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  status: 'in-progress' | 'on-hold' | 'completed' | 'pending';
  priority: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  materialType: string;
  projectType?: string;
  budget: number;
  spent: number;
  completion: number; // 0-100
  teamSize: number;
  estimatedCompletion: string; // ISO date
  color?: string; // Hex color for UI accent (e.g., "#0063a3")
  tags?: string[];
  foreman?: string;
  projectManager?: string;
  generalContractor?: string;
  superintendent?: string;
  createdAt?: string;
  updatedAt?: string;

  // NEW: Demo-specific fields
  demoModels?: DemoModel[]; // Available 3D models for this project
}

interface DemoModel {
  id: string; // Unique model identifier
  name: string; // Display name (e.g., "Office Complex Piping")
  fileName: string; // File on disk (e.g., "hero-project-piping.trb")
  // The API serves this at GET /models/{fileName}
}
```

### 3.2 Work Package

```typescript
type WorkPackageStatus = 'Draft' | 'Ready' | 'In Progress' | 'At Risk' | 'Complete' | 'Hold';

type Material = 'Carbon' | 'Stainless' | 'Copper' | 'Malleable' | 'Aluminum' | 'PVC' | 'Alloy';

interface WorkshopAssignment {
  workshopSlug: string;
  assignedAt: string; // ISO date
  assignedBy?: string;
  isPrimary?: boolean;
}

interface WorkPackage {
  id: string; // UUID or generated ID
  name: string; // Display name
  description?: string;
  priority: number; // Global priority (1 = highest)
  packageId: string; // Human-readable ID (e.g., "WP-001")
  projectId: string; // Reference to Project.id
  status: WorkPackageStatus;
  workshopAssignments: WorkshopAssignment[];
  needByDate?: string; // ISO date
  dueDate?: string;
  vdcDueDate?: string;
  fabricationStartDate?: string;
  assemblyCount: number; // Derived: count of assemblies linked to this WP
  progress: number; // 0-100
  completedItems: number;
  totalItems: number;
  tags: string[]; // Free-text tags
  workAreaSlugs: string[]; // Assigned work areas
  materials: Material[]; // Material tags
  createdAt: string;
  updatedAt: string;
  notes?: string;
  isReleasedToShop: boolean;
  releasedAt?: string;
  releasedBy?: string;
  isSplit?: boolean;
  splitFromId?: string;
}

// Create payload (what the client sends)
interface CreateWorkPackagePayload {
  name: string;
  prefix?: string;
  projectId: string;
  status?: WorkPackageStatus; // Defaults to "Draft"
  description?: string;
  needByDate?: string;
  dueDate?: string;
  vdcDueDate?: string;
  fabricationStartDate?: string;
  workshopAssignments?: WorkshopAssignment[];
  tags?: string[];
  materials?: Material[];
  notes?: string;
}

// Update payload (partial)
interface UpdateWorkPackagePayload {
  name?: string;
  description?: string;
  status?: WorkPackageStatus;
  priority?: number;
  needByDate?: string;
  dueDate?: string;
  vdcDueDate?: string;
  fabricationStartDate?: string;
  workshopAssignments?: WorkshopAssignment[];
  tags?: string[];
  materials?: Material[];
  workAreaSlugs?: string[];
  notes?: string;
  isReleasedToShop?: boolean;
}
```

### 3.3 Assembly

Assemblies represent groups of 3D elements (pipe spools). In the prototype, they use the `IFabItem` interface from the viewer. For the demo API, we store a simplified version that contains the essential fields the prototype needs.

```typescript
type DomainType = 'None' | 'Pipe' | 'Duct' | 'Electrical';

type AssemblyStatusType = 'None' | 'Ready For Fabrication' | 'In Fabrication' | 'Fabricated' | 'Shipped' | 'Installed';

interface Assembly {
  id: string; // UUID or generated ID
  name: string; // e.g., "ASM-001"
  modelId: string; // Which demo model this belongs to (DemoModel.id)
  projectId: string; // Which project
  workPackageId?: string; // Linked WP (optional)
  domain: DomainType;
  elementIds: string[]; // 3D element IDs from the model (e.g., ["modelId.trb-1234", "modelId.trb-5678"])
  assemblyColor?: string; // Hex color for visualization
  assemblyStatus: AssemblyStatusType;
  materials?: string[]; // Material tags (e.g., ["Copper", "Carbon Steel"])
  partCount: number; // Derived: elementIds.length
  description?: string;
  totalWeight?: number;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}

// Create payload
interface CreateAssemblyPayload {
  name: string;
  modelId: string;
  projectId: string;
  elementIds: string[];
  domain?: DomainType; // Defaults to "Pipe"
  workPackageId?: string;
  color?: string;
  materials?: string[];
}

// Update payload
interface UpdateAssemblyPayload {
  name?: string;
  elementIds?: string[];
  assemblyStatus?: AssemblyStatusType;
  workPackageId?: string;
  color?: string;
  materials?: string[];
}
```

### 3.4 Workshop and Work Area

These define the shop floor structure used by the Prioritize board.

```typescript
type WorkshopStatus = 'planning' | 'active' | 'maintenance' | 'inactive';

interface Workshop {
  id: string;
  slug: string; // URL-friendly (e.g., "main-shop")
  name: string; // Display name (e.g., "Main Fabrication Shop")
  code: string; // Short code (e.g., "MAIN")
  description?: string;
  status: WorkshopStatus;
  color?: string;
  sortOrder: number;
  workAreas: WorkArea[];
}

interface WorkArea {
  id: string;
  workshopId: string;
  slug: string; // e.g., "threaded"
  name: string; // e.g., "Threaded"
  code: string;
  description?: string;
  color: string; // Hex color
  sortOrder: number;
}

interface RoutingRule {
  id: string;
  conditionType: 'material' | 'tag';
  conditionValue: string; // e.g., "Copper"
  targetWorkAreaSlug: string; // e.g., "soldered"
  enabled: boolean;
  sortOrder: number;
}
```

---

## 4. API Endpoints

### 4.1 Projects

| Method   | Path                | Description        | Request Body           | Response               |
| -------- | ------------------- | ------------------ | ---------------------- | ---------------------- |
| `GET`    | `/api/projects`     | List all projects  | —                      | `Project[]`            |
| `GET`    | `/api/projects/:id` | Get single project | —                      | `Project`              |
| `PUT`    | `/api/projects/:id` | Update project     | Partial `Project`      | `Project`              |
| `POST`   | `/api/projects`     | Create project     | `Project` (without id) | `Project`              |
| `DELETE` | `/api/projects/:id` | Delete project     | —                      | `{ success: boolean }` |

### 4.2 Work Packages

| Method   | Path                               | Description                                                   | Request Body                                    | Response               |
| -------- | ---------------------------------- | ------------------------------------------------------------- | ----------------------------------------------- | ---------------------- |
| `GET`    | `/api/work-packages`               | List all WPs (optional `?projectId=X` filter)                 | —                                               | `WorkPackage[]`        |
| `GET`    | `/api/work-packages/:id`           | Get single WP                                                 | —                                               | `WorkPackage`          |
| `POST`   | `/api/work-packages`               | Create WP                                                     | `CreateWorkPackagePayload`                      | `WorkPackage`          |
| `PUT`    | `/api/work-packages/:id`           | Update WP                                                     | `UpdateWorkPackagePayload`                      | `WorkPackage`          |
| `DELETE` | `/api/work-packages/:id`           | Delete WP                                                     | —                                               | `{ success: boolean }` |
| `PATCH`  | `/api/work-packages/:id/status`    | Update status only                                            | `{ status: WorkPackageStatus }`                 | `WorkPackage`          |
| `PATCH`  | `/api/work-packages/:id/priority`  | Update priority                                               | `{ priority: number }`                          | `WorkPackage`          |
| `PATCH`  | `/api/work-packages/:id/work-area` | Assign to work area                                           | `{ workAreaSlug: string }`                      | `WorkPackage`          |
| `POST`   | `/api/work-packages/release`       | Bulk release to shop                                          | `{ ids: string[] }`                             | `{ updated: number }`  |
| `POST`   | `/api/work-packages/unrelease`     | Bulk unrelease                                                | `{ ids: string[] }`                             | `{ updated: number }`  |
| `POST`   | `/api/work-packages/hold`          | Bulk put on hold                                              | `{ ids: string[] }`                             | `{ updated: number }`  |
| `POST`   | `/api/work-packages/auto-assign`   | Auto-assign WPs to work areas based on material routing rules | `{ ids?: string[] }` (optional; all if omitted) | `{ assigned: number }` |

### 4.3 Assemblies

| Method   | Path                               | Description                                                                     | Request Body                        | Response               |
| -------- | ---------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------- | ---------------------- |
| `GET`    | `/api/assemblies`                  | List all assemblies (optional `?modelId=X&projectId=Y&workPackageId=Z` filters) | —                                   | `Assembly[]`           |
| `GET`    | `/api/assemblies/:id`              | Get single assembly                                                             | —                                   | `Assembly`             |
| `POST`   | `/api/assemblies`                  | Create assembly                                                                 | `CreateAssemblyPayload`             | `Assembly`             |
| `PUT`    | `/api/assemblies/:id`              | Update assembly                                                                 | `UpdateAssemblyPayload`             | `Assembly`             |
| `DELETE` | `/api/assemblies/:id`              | Delete assembly                                                                 | —                                   | `{ success: boolean }` |
| `PATCH`  | `/api/assemblies/:id/work-package` | Assign assembly to WP                                                           | `{ workPackageId: string \| null }` | `Assembly`             |

### 4.4 Workshops / Work Areas

| Method | Path                 | Description                        | Response        |
| ------ | -------------------- | ---------------------------------- | --------------- |
| `GET`  | `/api/workshops`     | List all workshops with work areas | `Workshop[]`    |
| `GET`  | `/api/routing-rules` | List all routing rules             | `RoutingRule[]` |

These are read-only for the demo. The seed data defines the shop structure.

### 4.5 Model Files

| Method | Path                | Description                                           | Response                                      |
| ------ | ------------------- | ----------------------------------------------------- | --------------------------------------------- |
| `GET`  | `/models/:fileName` | Download a .trb model file                            | Binary `.trb` file (application/octet-stream) |
| `GET`  | `/api/models`       | List available demo models (all projects' demoModels) | `DemoModel[]` with download URLs              |

Model files are served as static files from the `/models/` directory. The URL format is `http://<host>:<port>/models/hero-project-piping.trb`.

### 4.6 Admin / Reset

| Method | Path          | Description                                                  | Response                                                                       |
| ------ | ------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| `POST` | `/api/reset`  | Reset all data to curated seed state (drops and re-seeds DB) | `{ success: boolean, message: string }`                                        |
| `GET`  | `/api/status` | Health check — returns DB stats                              | `{ status: "ok", projects: number, workPackages: number, assemblies: number }` |

---

## 5. How the Prototype Connects

### 5.1 Environment Configuration

In the Angular prototype (`fabui-design`), a new optional field is added to the environment config:

```typescript
// apps/fabui-design/src/environments/environment.ts
export const environment: IEnvironment = {
  // ... existing fields ...
  demoApiUrl: 'http://localhost:3001', // Points to this demo API
};
```

### 5.2 Demo Data Service (Prototype Side)

A `DemoDataService` will be created in the prototype that:

1. Checks if `environment.demoApiUrl` is set
2. If yes, fetches data from the demo API instead of using in-memory mock data
3. If no, falls back to the existing mock data behavior

The existing `WorkPackagesService` signal initialization changes from:

```typescript
// BEFORE: In-memory mock data
private workPackagesSignal = signal<WorkPackage[]>([...MOCK_WORK_PACKAGES]);
```

To:

```typescript
// AFTER: Load from demo API on init, persist mutations back
constructor() {
  if (environment.demoApiUrl) {
    this.loadFromDemoApi();
  } else {
    this.workPackagesSignal.set([...MOCK_WORK_PACKAGES]);
  }
}
```

### 5.3 Model Loading Integration

The 3D viewer currently loads models from Trimble Connect. When `demoApiUrl` is configured, the model panel will:

1. Fetch the project's `demoModels` array from the demo API
2. Show those models in the models tab (instead of TC files)
3. When a model is toggled, load it from `{demoApiUrl}/models/{fileName}`
4. The viewer's existing URL-based loading path handles the rest (it already supports non-TC URLs)

### 5.4 Assembly Persistence

Currently, assembly CRUD in the prototype dispatches NgRx actions that execute locally (in-memory, with TODO comments for "actual API calls"). With the demo API:

1. The `AssemblyEffects` (or a new `DemoAssemblyEffects`) will call the demo API for create/update/delete
2. On model load, assemblies are fetched from `GET /api/assemblies?modelId=X` instead of being synthesized from the spool index
3. Created assemblies persist across page refreshes

---

## 6. Seed Data Strategy

### 6.1 Projects (3 demo projects)

| #   | Name                          | Status      | Models                | Role in Demo                                                |
| --- | ----------------------------- | ----------- | --------------------- | ----------------------------------------------------------- |
| 1   | "Metro Office Complex"        | In Progress | 1 piping model (.trb) | Hero project — full demo walkthrough, all workflows         |
| 2   | "Riverdale Medical Center"    | In Progress | 1 HVAC model (.trb)   | Secondary — multi-project visibility, color bars in WP list |
| 3   | "Parkview Residences Phase 2" | In Progress | None                  | Early-stage — placeholder WPs only, no 3D model             |

### 6.2 Work Packages (~15-20 across all projects)

Hero project gets 8-10 WPs with a mix of statuses:

| Status      | Count | Purpose                                      |
| ----------- | ----- | -------------------------------------------- |
| Draft       | 2     | Early planning, no assemblies                |
| Ready       | 2     | Ready for shop, has assemblies and due dates |
| In Progress | 3     | Active fabrication                           |
| At Risk     | 1     | Overdue, red styling on dashboard            |
| Complete    | 1     | Finished work                                |
| Hold        | 1     | Paused                                       |

Secondary project gets 4-5 WPs. Early-stage project gets 3-4 placeholder WPs (Draft, no assemblies).

Dashboard metric cards must show non-zero values:

- "Due This Week": at least 2 WPs with `needByDate` in the current week
- "On Hold": at least 1
- "Overdue": at least 1 with `needByDate` in the past + status not Complete
- "Not Released": several with `isReleasedToShop: false`

### 6.3 Assemblies (pre-created for hero project)

Pre-create 6-8 assemblies for the hero project model. Each assembly:

- Has a name (e.g., "ASM-001", "ASM-002")
- Contains real element IDs from the hero project .trb model
- Is linked to a work package
- Has material tags (for auto-assign: Copper → Soldered, Carbon → Welded, PVC → PVC/Plastic)

**How to get real element IDs:**

1. Start the demo API with just the model file (no assemblies yet)
2. Load the model in the prototype viewer
3. Use the existing assembly creation tools to select elements and create assemblies
4. The prototype sends `POST /api/assemblies` with the selected element IDs
5. The assemblies are now persisted in SQLite
6. Export the DB as seed data: `sqlite3 demo.db ".dump assemblies" > seed/assemblies.sql`
7. Or use the admin endpoint: `GET /api/admin/export-seed` that returns the current DB state as JSON

### 6.4 Workshops and Work Areas

Default shop structure (5 work areas):

| Workshop              | Work Areas                                                         |
| --------------------- | ------------------------------------------------------------------ |
| Main Fabrication Shop | Threaded, Welded, Soldered/Copper, PVC/Plastic, Hangers & Supports |

Default routing rules (for auto-assign):

| Material                     | Target Work Area |
| ---------------------------- | ---------------- |
| Carbon, Stainless, Malleable | Welded           |
| Copper                       | Soldered/Copper  |
| PVC                          | PVC/Plastic      |
| Aluminum                     | Threaded         |

---

## 7. Database Schema (SQLite)

```sql
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  data JSON NOT NULL,              -- Full project object as JSON
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE work_packages (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  data JSON NOT NULL,              -- Full WP object as JSON
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (project_id) REFERENCES projects(id)
);

CREATE TABLE assemblies (
  id TEXT PRIMARY KEY,
  model_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  work_package_id TEXT,
  data JSON NOT NULL,              -- Full assembly object as JSON
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (project_id) REFERENCES projects(id)
);

CREATE TABLE workshops (
  id TEXT PRIMARY KEY,
  data JSON NOT NULL
);

CREATE TABLE routing_rules (
  id TEXT PRIMARY KEY,
  data JSON NOT NULL
);

-- Indexes for common queries
CREATE INDEX idx_wp_project ON work_packages(project_id);
CREATE INDEX idx_assembly_model ON assemblies(model_id);
CREATE INDEX idx_assembly_project ON assemblies(project_id);
CREATE INDEX idx_assembly_wp ON assemblies(work_package_id);
```

**Why JSON columns?** The data models are complex with nested objects (workshopAssignments, tags arrays, etc.). Storing as JSON in SQLite keeps the schema simple and avoids complex migrations. SQLite's `json_extract()` can query into JSON fields when needed.

---

## 8. Key Implementation Details

### 8.1 CORS Configuration

The prototype runs on `localhost:4201` (or a deployed URL). The API must allow cross-origin requests:

```typescript
import cors from 'cors';

app.use(
  cors({
    origin: true, // Allow any origin (demo only)
    credentials: true,
  })
);
```

### 8.2 Model File Serving

```typescript
import express from 'express';
import path from 'path';

// Serve .trb files from the /models directory
app.use(
  '/models',
  express.static(path.join(__dirname, '..', 'models'), {
    setHeaders: (res) => {
      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('Access-Control-Allow-Origin', '*');
    },
  })
);
```

Model files can be large (10-100MB+). Consider:

- Setting appropriate `Cache-Control` headers (models don't change often)
- The prototype's `ModelCacheService` already caches models in IndexedDB on the client side

### 8.3 Auto-Increment for Work Package Numbers

When creating a WP, the API should auto-generate the `packageId`:

1. Query the highest existing `packageId` number for the given prefix + project
2. Increment by 1
3. Format as `{prefix}-{number}` (e.g., "WP-001", "WP-002")

### 8.4 Assembly Count on Work Packages

`WorkPackage.assemblyCount` is derived: when returning a WP, count assemblies where `workPackageId` matches. Update this count when assemblies are created/updated/deleted.

### 8.5 Reset Endpoint

```typescript
app.post('/api/reset', (req, res) => {
  // Drop all data
  db.exec('DELETE FROM assemblies');
  db.exec('DELETE FROM work_packages');
  db.exec('DELETE FROM projects');
  db.exec('DELETE FROM workshops');
  db.exec('DELETE FROM routing_rules');

  // Re-seed from JSON fixtures
  seedDatabase(db);

  res.json({ success: true, message: 'Database reset to seed state' });
});
```

### 8.6 Export Seed Endpoint (Development Utility)

After curating demo data (creating assemblies manually in the viewer), export the current DB state as seed files:

```typescript
app.get('/api/admin/export-seed', (req, res) => {
  const projects = db.prepare('SELECT data FROM projects').all();
  const workPackages = db.prepare('SELECT data FROM work_packages').all();
  const assemblies = db.prepare('SELECT data FROM assemblies').all();

  res.json({
    projects: projects.map((r) => JSON.parse(r.data)),
    workPackages: workPackages.map((r) => JSON.parse(r.data)),
    assemblies: assemblies.map((r) => JSON.parse(r.data)),
  });
});
```

Save this output as the seed JSON files for reproducible demo state.

---

## 9. Running the API

### Development

```bash
cd corsa-demo-api
npm install
npm run dev          # Starts on http://localhost:3001 with hot reload
```

### Configuration

```bash
PORT=3001            # Server port (default: 3001)
DB_PATH=./demo.db   # SQLite database file path
MODELS_DIR=./models  # Directory containing .trb files
```

### Adding New Models

1. Place the `.trb` file in the `/models/` directory
2. Update the seed data to include the model in a project's `demoModels` array
3. Run `POST /api/reset` to re-seed, or manually update via `PUT /api/projects/:id`

---

## 10. Integration Checklist (Prototype Side)

These changes happen in the `fabui-design` app in the MEP monorepo (separate work):

- [ ] Add `demoApiUrl` to `IEnvironment` interface and environment files
- [ ] Create `DemoDataService` in `libs/fabui-design/shared/data-access` that calls the demo API
- [ ] Modify `WorkPackagesService` to load from demo API when `demoApiUrl` is configured
- [ ] Modify `AssemblyEffects` to persist assembly CRUD to the demo API
- [ ] Modify the model panel's models tab to list `demoModels` from the project data
- [ ] Modify model loading to fetch from `{demoApiUrl}/models/{fileName}` for demo models
- [ ] Add `WorkPackageFocusNavigationService` that uses `demoModels` for Focus navigation
- [ ] Test all flows end-to-end: dashboard → WP list → 3D viewer → assembly creation → Focus view

---

## 11. Demo Data Curation Workflow

After the API is built and running:

1. **Start fresh:** `POST /api/reset` to load seed data (projects, WPs, workshops)
2. **Add model files:** Place `.trb` files in `/models/`, update project seed data
3. **Open the prototype** with `demoApiUrl` configured
4. **Navigate to a project** → open 3D viewer → load the demo model
5. **Create assemblies** using the viewer's selection tools — they persist to the API
6. **Link assemblies to WPs** — the WPs' `assemblyCount` updates automatically
7. **Verify dashboard** — metric cards, active projects, active WPs all show real data
8. **Export the state:** `GET /api/admin/export-seed` → save as new seed files
9. **Commit seed files** to the repo for reproducible demos
10. **Before each demo session:** `POST /api/reset` to restore the curated state

---

## 12. Future Considerations

- **Authentication:** Not needed for controlled demo sessions. Add basic auth later if the API is exposed publicly.
- **Multi-user:** SQLite handles concurrent reads fine. For concurrent writes, consider WAL mode (`PRAGMA journal_mode=WAL`).
- **Deployment:** Can run on any machine — laptop, internal VM, or cloud instance. For the beta share-out, consider deploying alongside the prototype on the same server.
- **Migration to real Corsa API:** The demo API endpoints are designed to mirror what a real Corsa backend would eventually provide. When the real API is ready, the prototype's `DemoDataService` can be replaced with the production API client with minimal changes.
