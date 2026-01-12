# FAB UI Data Access Library

## 📋 Overview

This library contains all data models, mock data, services, and NgRx state management for the FAB UI application.

## 🗂️ Structure

```
data-access/
├── models/              # TypeScript data models
│   ├── project.model.ts
│   ├── worker.model.ts
│   ├── work-package.model.ts
│   ├── task.model.ts
│   ├── mock-database.model.ts
│   └── index.ts
├── mock-database.data.ts  # Centralized mock data
├── +state/              # NgRx state management
│   ├── actions.ts
│   ├── effects.ts
│   ├── facade.ts
│   ├── reducer.ts
│   ├── selectors.ts
│   └── service.ts
└── README.md
```

## 📊 Mock Database

The mock database (`mock-database.data.ts`) serves as the single source of truth for all mock data during development.

### Available Mock Data

- **MOCK_WORKERS** (10 workers) - Electricians, plumbers, HVAC technicians, etc.
- **MOCK_PROJECTS** (5 projects) - Various construction projects in different states
- **MOCK_WORK_PACKAGES** (8 packages) - Work packages assigned to projects
- **MOCK_TASKS** (8 tasks) - Individual tasks within work packages

### Usage

```typescript
import { 
  MOCK_PROJECTS, 
  MOCK_WORKERS,
  Project,
  Worker 
} from '@hcworkspace/fabui-design/shared/data-access';

// Use mock data directly
const projects = MOCK_PROJECTS;

// Get a deep copy to prevent mutations
import { getMockDatabaseCopy } from '@hcworkspace/fabui-design/shared/data-access';
const database = getMockDatabaseCopy();
```

## 🎯 Models

### Project

Represents a fabrication project with the following properties:

- `id` - Unique identifier (e.g., "PROJ-001")
- `name` - Project name
- `description` - Detailed description
- `status` - Planning | In Progress | On Hold | Completed | Cancelled
- `startDate` - ISO 8601 date string
- `endDate` - ISO 8601 date string
- `location` - Physical location
- `projectManager` - Worker ID of project manager
- `tags` - Array of tags for categorization
- `createdAt` - ISO 8601 timestamp
- `updatedAt` - ISO 8601 timestamp

### Worker

Represents a worker/employee:

- `id` - Unique identifier (e.g., "WRK-001")
- `name` - Full name
- `initials` - Two-letter initials
- `email` - Email address
- `role` - Job role (Electrician, Plumber, etc.)
- `active` - Boolean indicating active status

### WorkPackage

Represents a work package within a project:

- `id` - Unique identifier (e.g., "WP-001")
- `name` - Display name (e.g., "WP-055")
- `projectId` - Parent project ID
- `project` - Project name for display
- `status` - Pending | In Progress | On Hold | Completed | Cancelled
- `progress` - Completion percentage (0-100)
- `assy` - Assembly count
- `startDate` - ISO 8601 date string
- `dueDate` - ISO 8601 date string
- `tags` - Array of tags
- `activeWorkers` - Array of worker summaries
- `assignedWorkerIds` - Array of worker IDs
- `description` - Detailed description
- `createdAt` - ISO 8601 timestamp
- `updatedAt` - ISO 8601 timestamp

### Task

Represents an individual task:

- `id` - Unique identifier (e.g., "TSK-001")
- `name` - Task name
- `workPackageId` - Parent work package ID
- `status` - Todo | In Progress | Done | Blocked
- `priority` - Low | Medium | High | Urgent
- `assignedTo` - Worker ID
- `dueDate` - ISO 8601 date string
- `completedDate` - Optional completion date
- `description` - Detailed description
- `estimatedHours` - Estimated time
- `actualHours` - Actual time spent
- `createdAt` - ISO 8601 timestamp
- `updatedAt` - ISO 8601 timestamp

## 🔄 Adding More Mock Data

When adding new mock data to `mock-database.data.ts`:

1. **Follow existing patterns** - Keep the same structure and naming conventions
2. **Use consistent IDs** - Follow the pattern (PROJ-XXX, WRK-XXX, etc.)
3. **Maintain relationships** - Ensure foreign keys reference existing entities
4. **Use ISO 8601 dates** - All dates should be in ISO 8601 format
5. **Update counts** - Update comments showing total count of entities
6. **Export constants** - Export individual arrays for direct access

### Example: Adding a New Project

```typescript
export const MOCK_PROJECTS: Project[] = [
  // ... existing projects
  {
    id: 'PROJ-006',  // Increment ID
    name: 'New Facility F',
    description: 'Description here',
    status: 'Planning',
    startDate: '2025-01-01T00:00:00Z',
    endDate: '2025-12-31T00:00:00Z',
    location: 'Location here',
    projectManager: 'WRK-008',  // Reference existing worker
    tags: ['Tag1', 'Tag2'],
    createdAt: '2024-11-11T10:00:00Z',
    updatedAt: '2024-11-11T10:00:00Z',
  },
];
```

## 🧪 Future: NgRx Integration

The mock data will eventually be replaced with real API calls managed through NgRx:

1. **Actions** - Define data operations (load, create, update, delete)
2. **Effects** - Handle async API calls
3. **Reducer** - Manage state updates
4. **Selectors** - Query state efficiently
5. **Facade** - Provide simple API for components

Components should use the **Facade pattern** to access data:

```typescript
import { DataAccessFacade } from '@hcworkspace/fabui-design/shared/data-access';

constructor(private dataAccessFacade: DataAccessFacade) {
  // Subscribe to data
  this.dataAccessFacade.projects$.subscribe(projects => {
    this.projects.set(projects);
  });
}

ngOnInit() {
  // Dispatch action to load data
  this.dataAccessFacade.getProjects();
}
```

## 📚 Resources

- [Nx Library Architecture](https://nx.dev/concepts/more-concepts/library-types)
- [NgRx Patterns](https://ngrx.io/guide/store)
- [TypeScript Best Practices](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html)