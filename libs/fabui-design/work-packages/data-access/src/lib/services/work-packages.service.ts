import { Injectable, signal, computed, inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { combineLatest, Observable, of, delay, map } from 'rxjs';
import { catchError, concatMap, filter, take, timeout } from 'rxjs/operators';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { SearchResponse } from '@hcworkspace/fabui-design/shared/util';
import {
  WorkPackage,
  WorkPackageStatus,
  Material,
  WorkshopAssignment,
  WorkPackageGroupSummary,
  DEFAULT_DEPARTMENT_STATUS,
  WorkPackageDepartmentStatus,
  isReleasedToShopStatus,
  syncWorkPackageReleasedFlag,
  UNASSIGNED_ESTIMATED_HOURS_KEY,
} from '../models/work-package.model';
import { Project } from '../models/project.model';
import { Workshop } from '../models/workshop.model';
import {
  appendRuntimeFabricationForModel,
  computeVisiblePrototypeCorsaIdsForMocks,
  corsaProjectIdForTrimble,
  IFabItem,
  MODEL_WP_SEED,
  MOCK_TRIMBLE_GATE_MS,
} from '@hcworkspace/fabui-design/shared/data-access';
import { MOCK_PROJECTS } from '../mock-data/work-packages.mock';
import { WORK_PACKAGE_SEED_PROFILES } from '../mock-data/work-package-seed-profiles';
import { ShopStructureService } from './shop-structure.service';
// eslint-disable-next-line @nx/enforce-module-boundaries -- localAuthBypass fast-path mirrors mock-database.data.ts precedent
import { environment } from 'apps/fabui-design/src/environments/environment';
import { mapFabItemToWorkPackage } from '../utils/map-fab-item-to-work-package';

/**
 * Filter criteria for work packages
 */
export type DueDateRange =
  | 'all'
  | '7days'
  | '30days'
  | '60days'
  | 'overdue'
  | 'today'
  | 'this-week'
  | 'next-week'
  | 'this-month';

export interface WorkPackageFilter {
  projectId?: string;
  projectIds?: string[];
  workshopSlug?: string;
  workshopSlugs?: string[];
  workAreaSlugs?: string[];
  statuses?: WorkPackageStatus[];
  materials?: Material[];
  tags?: string[];
  searchTerm?: string;
  /** Filter by Package ID (partial match, case-insensitive) */
  packageIdSearch?: string;
  dueDateRange?: DueDateRange;
  /** Custom date range - "from" date (ISO string) for Due Date filtering */
  needByDateFrom?: string | null;
  /** Custom date range - "to" date (ISO string) for Due Date filtering */
  needByDateTo?: string | null;
  /** Custom date range for VDC Due Date filtering */
  vdcDueDateFrom?: string | null;
  vdcDueDateTo?: string | null;
  /** Custom date range for Fabrication Start Date filtering */
  fabricationStartDateFrom?: string | null;
  fabricationStartDateTo?: string | null;
  /** Filter by released to shop status: true = released only, false = not released only, undefined = all */
  isReleasedToShop?: boolean;
  /** Filter by on-hold condition flag */
  isOnHold?: boolean;
  /** Filter by at-risk condition flag */
  isAtRisk?: boolean;
  /** Filter by assignment status: true = assigned to workshop, false = unassigned, undefined = all */
  isAssigned?: boolean;
  /** Project metadata filters (master list only) */
  projectTypes?: string[];
  generalContractors?: string[];
  projectManagers?: string[];
  foremen?: string[];
  superintendents?: string[];
  /** Filter by group name (partial match per term) */
  groupNames?: string[];
  /** Only work packages that have at least one group */
  hasGroups?: boolean;
}

/**
 * Pagination options
 */
export interface PaginationOptions {
  page: number;
  pageSize: number;
}

/**
 * @deprecated Use SearchResponse from @hcworkspace/fabui-design/shared/util instead
 */
export type PaginatedResponse<T> = SearchResponse<T>;

/**
 * Bulk action result
 */
export interface BulkActionResult {
  successCount: number;
  skippedCount: number;
  skippedIds: string[];
  successIds: string[];
}

/**
 * Result of releasing work packages to shop with automatic work-area assignment.
 */
export interface ReleaseToShopAutoAssignResult extends BulkActionResult {
  /** Released WPs that received at least one work area from routing rules */
  autoAssignedCount: number;
  /** Released WPs with no routing match (will appear in Unassigned on the board) */
  unassignedCount: number;
}

/**
 * Payload for creating a new work package from the dropdown form
 */
export interface CreateWorkPackagePayload {
  projectId: string;
  name: string;
  status: WorkPackageStatus;
  dueDate?: string;
  vdcDueDate?: string;
  fabricationStartDate?: string;
  description?: string;
  tags?: string[];
  workshopSlug?: string;
}

/** Prototype: workshop slug for fabrication packages that should load already released on the WP list. */
const PROTOTYPE_AUTO_RELEASE_WORKSHOP_SLUG = 'pipe-shop';

@Injectable({
  providedIn: 'root',
})
export class WorkPackagesService {
  private shopStructure = inject(ShopStructureService);
  private projectsFacade = inject(ProjectsFacade);

  private static buildInitialWorkPackagesFromRegistry(): WorkPackage[] {
    const list: WorkPackage[] = [];
    let priority = 1;
    for (const seed of MODEL_WP_SEED) {
      for (const fabWp of seed.workPackages) {
        const mapped = mapFabItemToWorkPackage(fabWp, seed.projectId);
        list.push(
          syncWorkPackageReleasedFlag({
            ...mapped,
            priority: priority++,
            departmentStatus: { ...DEFAULT_DEPARTMENT_STATUS },
            isOnHold: mapped.isOnHold ?? false,
            isAtRisk: mapped.isAtRisk ?? false,
          })
        );
      }
    }
    return list;
  }

  // Internal state using signals for reactivity
  private workPackagesSignal = signal<WorkPackage[]>([]);

  /**
   * After Trimble Connect user projects load (or degradation), restricts prototype mocks to Corsa projects
   * the user may access — same IDs as Corsa sandbox project search.
   */
  private readonly visiblePrototypeProjectIds = signal<ReadonlySet<string> | undefined>(undefined);

  constructor() {
    const raw = WorkPackagesService.buildInitialWorkPackagesFromRegistry();
    this.workPackagesSignal.set(this.applyPrototypeSeedProfiles(raw));

    // In local auth-bypass mode there is no TC token, so the gate would sit
    // undefined for the full MOCK_TRIMBLE_GATE_MS before the timeout fires.
    // Skip straight to the degradation path so the board is populated immediately.
    if (environment.localAuthBypass) {
      const ids = computeVisiblePrototypeCorsaIdsForMocks(undefined);
      this.visiblePrototypeProjectIds.set(ids);
      this.projectsSignal.set(MOCK_PROJECTS.filter((p) => ids.has(p.id)));
      return;
    }

    this.projectsFacade.loadCustomerProjects();

    combineLatest([this.projectsFacade.allUserProjects$, this.projectsFacade.isLoaded$])
      .pipe(
        filter(([, loaded]) => loaded),
        take(1),
        timeout({ first: MOCK_TRIMBLE_GATE_MS }),
        map(([accessibleTcProjects]) =>
          computeVisiblePrototypeCorsaIdsForMocks(accessibleTcProjects)
        ),
        catchError(() => of(computeVisiblePrototypeCorsaIdsForMocks(undefined)))
      )
      .subscribe((ids) => {
        this.visiblePrototypeProjectIds.set(ids);
        this.projectsSignal.set(MOCK_PROJECTS.filter((p) => ids.has(p.id)));
      });
  }

  /** Work packages belonging to Corsa prototype projects the current Trimble identity may access */
  private gatedPackagesSnapshot(): WorkPackage[] {
    const ids = this.visiblePrototypeProjectIds();
    const all = this.workPackagesSignal();
    if (ids === undefined) {
      return [];
    }
    return all.filter((wp) => ids.has(wp.projectId));
  }

  private getVisibleProjectIds$(): Observable<ReadonlySet<string>> {
    const current = this.visiblePrototypeProjectIds();
    if (current !== undefined) {
      return of(current);
    }

    return toObservable(this.visiblePrototypeProjectIds).pipe(
      filter((ids): ids is ReadonlySet<string> => ids !== undefined),
      take(1)
    );
  }

  /**
   * Prototype seed: apply curated status/work-area profiles, then auto-release remaining pipe-shop drafts.
   */
  private applyPrototypeSeedProfiles(packages: WorkPackage[]): WorkPackage[] {
    const now = new Date();
    return packages.map((wp) => {
      const profile = WORK_PACKAGE_SEED_PROFILES[wp.id];
      if (profile) {
        const workAreaSlugs = profile.workAreaSlugs ?? this.calculateAutoWorkAreaAssignments(wp);
        const workshopAssignments =
          workAreaSlugs.length > 0
            ? this.deriveWorkshopAssignments(workAreaSlugs, wp.workshopAssignments, now)
            : wp.workshopAssignments;
        const released = isReleasedToShopStatus(profile.status);
        return syncWorkPackageReleasedFlag({
          ...wp,
          status: profile.status,
          isOnHold: profile.isOnHold ?? false,
          isAtRisk: profile.isAtRisk ?? false,
          progress: profile.progress ?? wp.progress,
          workAreaSlugs,
          workshopAssignments,
          departmentStatus: profile.departmentStatus ?? this.seedDemoDepartmentStatus(wp.id),
          seedAssemblyProgress: profile.assemblyProgress ?? wp.seedAssemblyProgress,
          estimatedHoursByWorkArea: {
            ...(profile.estimatedHoursByWorkArea ?? {}),
            ...(wp.estimatedHoursByWorkArea ?? {}),
          },
          releasedAt: released ? wp.releasedAt ?? now : undefined,
          releasedBy: released ? wp.releasedBy ?? 'Prototype' : undefined,
        });
      }

      const isPipeShop = wp.workshopAssignments.some(
        (a) => a.workshopSlug === PROTOTYPE_AUTO_RELEASE_WORKSHOP_SLUG
      );
      if (!isPipeShop || isReleasedToShopStatus(wp.status) || !wp.dueDate) {
        return syncWorkPackageReleasedFlag({
          ...wp,
          isOnHold: wp.isOnHold ?? false,
          isAtRisk: wp.isAtRisk ?? false,
        });
      }

      const workAreaSlugs = this.calculateAutoWorkAreaAssignments(wp);
      const workshopAssignments =
        workAreaSlugs.length > 0
          ? this.deriveWorkshopAssignments(workAreaSlugs, wp.workshopAssignments, now)
          : [];
      return syncWorkPackageReleasedFlag({
        ...wp,
        status: 'Released to Shop',
        releasedAt: now,
        releasedBy: 'Prototype',
        workAreaSlugs,
        workshopAssignments,
        departmentStatus: this.seedDemoDepartmentStatus(wp.id),
        isOnHold: false,
        isAtRisk: false,
      });
    });
  }

  private seedDemoDepartmentStatus(workPackageId: string): WorkPackageDepartmentStatus {
    const hash = workPackageId.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
    const variant = hash % 4;
    switch (variant) {
      case 0:
        return { fabrication: 'In Progress', shipping: 'Not Started', field: 'Not Started' };
      case 1:
        return { fabrication: 'Complete', shipping: 'In Progress', field: 'Not Started' };
      case 2:
        return { fabrication: 'Complete', shipping: 'Complete', field: 'Not Started' };
      default:
        return { fabrication: 'Not Started', shipping: 'Not Started', field: 'Not Started' };
    }
  }

  private projectsSignal = signal<Project[]>([]);

  // Public readonly signals
  readonly workPackages = computed(() => this.gatedPackagesSnapshot());
  readonly projects = this.projectsSignal.asReadonly();
  /** Workshops from the centralized shop structure */
  readonly workshops = this.shopStructure.workshops;

  // Computed signals for quick access
  readonly workPackageCount = computed(() => this.workPackages().length);

  /**
   * Scan existing packageIds for a given prefix and return the next number + padding.
   * e.g. if WP-1220 is the highest, returns { next: 1221, padding: 4 }
   */
  getNextPackageNumber(prefix: string, projectId?: string): { next: number; padding: number } {
    const lowerPrefix = prefix.toLowerCase();
    let maxNumber = 0;
    let detectedPadding = 3;

    for (const wp of this.workPackagesSignal()) {
      if (projectId && wp.projectId !== projectId) continue;
      const pid = wp.packageId?.toLowerCase() ?? '';
      if (pid.startsWith(lowerPrefix + '-')) {
        const suffix = wp.packageId.substring(prefix.length + 1);
        const num = parseInt(suffix, 10);
        if (!isNaN(num) && num > maxNumber) {
          maxNumber = num;
          detectedPadding = Math.max(suffix.length, 3);
        }
      }
    }

    return { next: maxNumber + 1, padding: detectedPadding };
  }

  /**
   * Find the prefix used by the most recently created WP for a given project.
   * Returns 'WP' as a fallback if no WPs exist for the project.
   */
  getLastPrefixForProject(projectId: string): string {
    const projectWps = this.workPackagesSignal()
      .filter((wp) => wp.projectId === projectId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    if (projectWps.length === 0) return '';

    const latestId = projectWps[0].packageId;
    const dashIndex = latestId.lastIndexOf('-');
    return dashIndex > 0 ? latestId.substring(0, dashIndex) : '';
  }

  /** After a WP is created in the 3D viewer, mirror it in the list + session registry merge. */
  syncViewerCreatedFabWorkPackage(fabWp: IFabItem, trimbleProjectId: string, panelModelId: string): void {
    const corsa = corsaProjectIdForTrimble(trimbleProjectId);
    if (!corsa) return;
    const row = mapFabItemToWorkPackage(fabWp, corsa);
    this.workPackagesSignal.update((list) => {
      if (list.some((w) => w.id === row.id)) return list;
      const nextPri = list.reduce((m, w) => Math.max(m, w.priority), 0) + 1;
      return [{ ...row, priority: nextPri }, ...list];
    });
    appendRuntimeFabricationForModel(panelModelId, fabWp, []);
  }

  /**
   * Simulate API delay for realistic behavior
   */
  private simulateDelay<T>(data: T, delayMs = 800): Observable<T> {
    return of(data).pipe(delay(delayMs));
  }

  // ============================================
  // READ OPERATIONS
  // ============================================

  /**
   * Get all work packages with optional filtering
   */
  getWorkPackages(filter?: WorkPackageFilter): Observable<WorkPackage[]> {
    return this.getVisibleProjectIds$().pipe(
      concatMap(() => {
        let packages = [...this.gatedPackagesSnapshot()];

        if (filter) {
          packages = this.applyFilters(packages, filter);
        }

        packages.sort((a, b) => a.priority - b.priority);

        return this.simulateDelay(packages);
      })
    );
  }

  /**
   * Get work packages with pagination
   */
  getWorkPackagesPaginated(
    filter?: WorkPackageFilter,
    pagination?: PaginationOptions
  ): Observable<SearchResponse<WorkPackage>> {
    return this.getVisibleProjectIds$().pipe(
      concatMap(() => {
        let packages = [...this.gatedPackagesSnapshot()];

        if (filter) {
          packages = this.applyFilters(packages, filter);
        }

        packages.sort((a, b) => a.priority - b.priority);

        const page = pagination?.page ?? 1;
        const pageSize = pagination?.pageSize ?? 25;
        const totalCount = packages.length;
        const totalPages = Math.ceil(totalCount / pageSize);
        const pageIndex = Math.max(0, page - 1);

        const startIndex = pageIndex * pageSize;
        const data = packages.slice(startIndex, startIndex + pageSize);

        return this.simulateDelay<SearchResponse<WorkPackage>>({
          data,
          pagination: {
            pageIndex,
            pageSize,
            totalItems: totalCount,
            totalPages,
            hasPrevious: pageIndex > 0,
            hasNext: pageIndex < totalPages - 1,
          },
        });
      })
    );
  }

  /**
   * Get a single work package by ID
   */
  getWorkPackageById(id: string): Observable<WorkPackage | undefined> {
    return this.getVisibleProjectIds$().pipe(
      concatMap((ids) => {
        const wp = this.workPackagesSignal().find((p) => p.id === id);
        if (!wp || !ids.has(wp.projectId)) {
          return this.simulateDelay(undefined);
        }
        return this.simulateDelay(wp);
      })
    );
  }

  /**
   * Get all projects
   */
  getProjects(): Observable<Project[]> {
    return this.getVisibleProjectIds$().pipe(
      concatMap(() => this.simulateDelay([...this.projectsSignal()]))
    );
  }

  /**
   * Get project by ID
   */
  getProjectById(id: string): Project | undefined {
    return this.projectsSignal().find((p) => p.id === id);
  }

  /**
   * Get all workshops from the shop structure service
   */
  getWorkshops(): Observable<Workshop[]> {
    return this.simulateDelay([...this.shopStructure.workshops()]);
  }

  /**
   * Get work packages grouped by workshop
   */
  getWorkPackagesByWorkshop(filter?: WorkPackageFilter): Observable<Map<string, WorkPackage[]>> {
    return this.getWorkPackages(filter).pipe(
      map((packages) => {
        const grouped = new Map<string, WorkPackage[]>();

        // Initialize all workshops from the shop structure
        this.shopStructure.workshops().forEach((ws) => {
          grouped.set(ws.slug, []);
        });

        // Group packages (a package can appear in multiple workshops)
        packages.forEach((wp) => {
          wp.workshopAssignments.forEach((assignment) => {
            const list = grouped.get(assignment.workshopSlug) ?? [];
            list.push(wp);
            grouped.set(assignment.workshopSlug, list);
          });
        });

        // Sort each group by priority
        grouped.forEach((list) => {
          list.sort((a, b) => a.priority - b.priority);
        });

        return grouped;
      })
    );
  }

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  /**
   * Create a new work package from the dropdown form data.
   * Generates a unique ID, assigns priority, and appends to the store.
   */
  createWorkPackage(payload: CreateWorkPackagePayload): Observable<WorkPackage> {
    const packages = this.workPackagesSignal();
    const now = new Date();
    const existingIds = new Set(packages.map((p) => p.id));
    let nextId = payload.name;
    if (existingIds.has(nextId)) {
      nextId = `${payload.name}-${Math.random().toString(36).slice(2, 6)}`;
    }
    const maxPriority = packages.reduce((max, p) => Math.max(max, p.priority), 0);

    const parsedDueDate = payload.dueDate ? new Date(payload.dueDate) : undefined;
    const parsedVdcDueDate = payload.vdcDueDate ? new Date(payload.vdcDueDate) : undefined;
    const parsedFabStartDate = payload.fabricationStartDate ? new Date(payload.fabricationStartDate) : undefined;

    const newWp: WorkPackage = {
      id: nextId,
      name: payload.name,
      description: payload.description ?? '',
      priority: maxPriority + 1,
      packageId: payload.name,
      projectId: payload.projectId,
      status: payload.status,
      workshopAssignments: payload.workshopSlug
        ? [{ workshopSlug: payload.workshopSlug, assignedAt: now, isPrimary: true }]
        : [],
      needByDate: parsedDueDate,
      dueDate: parsedDueDate,
      vdcDueDate: parsedVdcDueDate,
      fabricationStartDate: parsedFabStartDate,
      assemblyCount: 0,
      progress: 0,
      completedItems: 0,
      totalItems: 0,
      tags: payload.tags ?? [],
      workAreaSlugs: [],
      materials: [],
      createdAt: now,
      updatedAt: now,
      isReleasedToShop: false,
      isOnHold: false,
      isAtRisk: false,
      groupCount: 0,
      groups: [],
      departmentStatus: { ...DEFAULT_DEPARTMENT_STATUS },
      estimatedHoursByWorkArea: {},
    };

    this.workPackagesSignal.set([newWp, ...packages]);

    return this.simulateDelay(newWp, 400);
  }

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  /**
   * Update work package status
   */
  updateStatus(id: string, status: WorkPackageStatus): Observable<WorkPackage | undefined> {
    const packages = this.workPackagesSignal();
    const index = packages.findIndex((p) => p.id === id);

    if (index === -1) {
      return this.simulateDelay(undefined);
    }

    const updated = syncWorkPackageReleasedFlag({
      ...packages[index],
      status,
      updatedAt: new Date(),
    });

    const newPackages = [...packages];
    newPackages[index] = updated;
    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay(updated);
  }

  /**
   * Update work package priority
   */
  updatePriority(id: string, newPriority: number): Observable<WorkPackage | undefined> {
    const packages = this.workPackagesSignal();
    const index = packages.findIndex((p) => p.id === id);

    if (index === -1) {
      return this.simulateDelay(undefined);
    }

    const updated = {
      ...packages[index],
      priority: newPriority,
      updatedAt: new Date(),
    };

    const newPackages = [...packages];
    newPackages[index] = updated;

    // Reorder other packages to maintain unique priorities
    this.reorderPriorities(newPackages, id, newPriority);

    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay(updated);
  }

  /**
   * Update estimated hours for a work package in a board column context.
   */
  updateEstimatedHours(
    id: string,
    workAreaSlug: string | undefined,
    hours: number
  ): Observable<WorkPackage | undefined> {
    const packages = this.workPackagesSignal();
    const index = packages.findIndex((p) => p.id === id);

    if (index === -1) {
      return this.simulateDelay(undefined);
    }

    const key = workAreaSlug ?? UNASSIGNED_ESTIMATED_HOURS_KEY;
    const normalizedHours = Math.max(0, Math.round(hours));
    const existing = packages[index].estimatedHoursByWorkArea ?? {};

    const updated = {
      ...packages[index],
      estimatedHoursByWorkArea: {
        ...existing,
        [key]: normalizedHours,
      },
      updatedAt: new Date(),
    };

    const newPackages = [...packages];
    newPackages[index] = updated;
    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay(updated);
  }

  /**
   * Update work package progress
   */
  updateProgress(id: string, progress: number): Observable<WorkPackage | undefined> {
    const packages = this.workPackagesSignal();
    const index = packages.findIndex((p) => p.id === id);

    if (index === -1) {
      return this.simulateDelay(undefined);
    }

    const updated = {
      ...packages[index],
      progress: Math.max(0, Math.min(100, progress)),
      updatedAt: new Date(),
    };

    const newPackages = [...packages];
    newPackages[index] = updated;
    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay(updated);
  }

  /**
   * Assign work package to work area(s).
   * Since work areas are strictly nested under workshops, this also
   * derives and sets the corresponding workshop assignments automatically.
   */
  assignToWorkArea(id: string, workAreaSlugs: string[]): Observable<WorkPackage | undefined> {
    const packages = this.workPackagesSignal();
    const index = packages.findIndex((p) => p.id === id);

    if (index === -1) {
      return this.simulateDelay(undefined);
    }

    const now = new Date();

    // Derive workshop assignments from the work area slugs
    const workshopSlugsSet = new Set<string>();
    for (const waSlug of workAreaSlugs) {
      const parentWs = this.shopStructure.getWorkshopForWorkArea(waSlug);
      if (parentWs) {
        workshopSlugsSet.add(parentWs.slug);
      }
    }

    const existingAssignments = packages[index].workshopAssignments;
    const workshopAssignments: WorkshopAssignment[] = Array.from(workshopSlugsSet).map((slug) => {
      const existing = existingAssignments.find((a) => a.workshopSlug === slug);
      return existing ?? { workshopSlug: slug, assignedAt: now };
    });

    const updated = {
      ...packages[index],
      workAreaSlugs,
      workshopAssignments,
      updatedAt: now,
    };

    const newPackages = [...packages];
    newPackages[index] = updated;
    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay(updated);
  }

  assignToWorkshop(id: string, workshopSlugs: string[]): Observable<WorkPackage | undefined> {
    const packages = this.workPackagesSignal();
    const index = packages.findIndex((p) => p.id === id);

    if (index === -1) {
      return this.simulateDelay(undefined);
    }

    const assignments: WorkshopAssignment[] = workshopSlugs.map((slug) => ({
      workshopSlug: slug,
      assignedAt: new Date(),
    }));

    const updated = {
      ...packages[index],
      workshopAssignments: assignments,
      updatedAt: new Date(),
    };

    const newPackages = [...packages];
    newPackages[index] = updated;
    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay(updated);
  }

  /**
   * Add workshop assignment to a package
   */
  addWorkshopAssignment(id: string, workshopSlug: string): Observable<WorkPackage | undefined> {
    const packages = this.workPackagesSignal();
    const index = packages.findIndex((p) => p.id === id);

    if (index === -1) {
      return this.simulateDelay(undefined);
    }

    const wp = packages[index];

    // Check if already assigned
    if (wp.workshopAssignments.some((a) => a.workshopSlug === workshopSlug)) {
      return this.simulateDelay(wp);
    }

    const updated = {
      ...wp,
      workshopAssignments: [...wp.workshopAssignments, { workshopSlug, assignedAt: new Date() }],
      updatedAt: new Date(),
    };

    const newPackages = [...packages];
    newPackages[index] = updated;
    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay(updated);
  }

  /**
   * Remove workshop assignment from a package (must keep at least one)
   */
  removeWorkshopAssignment(id: string, workshopSlug: string): Observable<WorkPackage | undefined> {
    const packages = this.workPackagesSignal();
    const index = packages.findIndex((p) => p.id === id);

    if (index === -1) {
      return this.simulateDelay(undefined);
    }

    const wp = packages[index];

    // Cannot remove if only one assignment
    if (wp.workshopAssignments.length <= 1) {
      return this.simulateDelay(wp);
    }

    const updated = {
      ...wp,
      workshopAssignments: wp.workshopAssignments.filter((a) => a.workshopSlug !== workshopSlug),
      updatedAt: new Date(),
    };

    const newPackages = [...packages];
    newPackages[index] = updated;
    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay(updated);
  }

  /**
   * Generic update for a work package from the edit form.
   */
  updateWorkPackage(id: string, payload: Partial<CreateWorkPackagePayload>): Observable<WorkPackage | undefined> {
    const packages = this.workPackagesSignal();
    const index = packages.findIndex((p) => p.id === id);

    if (index === -1) {
      return this.simulateDelay(undefined);
    }

    const existing = packages[index];
    const now = new Date();
    const parsedDueDate = payload.dueDate ? new Date(payload.dueDate) : existing.dueDate;
    const parsedVdcDueDate = payload.vdcDueDate !== undefined
      ? (payload.vdcDueDate ? new Date(payload.vdcDueDate) : undefined)
      : existing.vdcDueDate;
    const parsedFabStartDate = payload.fabricationStartDate !== undefined
      ? (payload.fabricationStartDate ? new Date(payload.fabricationStartDate) : undefined)
      : existing.fabricationStartDate;

    const updated: WorkPackage = {
      ...existing,
      name: payload.name ?? existing.name,
      packageId: payload.name ?? existing.packageId,
      description: payload.description ?? existing.description,
      status: payload.status ?? existing.status,
      tags: payload.tags ?? existing.tags,
      dueDate: parsedDueDate,
      needByDate: parsedDueDate,
      vdcDueDate: parsedVdcDueDate,
      fabricationStartDate: parsedFabStartDate,
      workshopAssignments: payload.workshopSlug
        ? [{ workshopSlug: payload.workshopSlug, assignedAt: now, isPrimary: true }]
        : existing.workshopAssignments,
      updatedAt: now,
    };

    const newPackages = [...packages];
    newPackages[index] = updated;
    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay(updated, 300);
  }

  /**
   * Update fabrication scope counts after a placeholder WP is assigned to a model in the viewer.
   */
  syncWorkPackageFabricationScope(
    id: string,
    scope: { assemblyCount: number; totalItems: number }
  ): Observable<WorkPackage | undefined> {
    const packages = this.workPackagesSignal();
    const index = packages.findIndex((p) => p.id === id);

    if (index === -1) {
      return this.simulateDelay(undefined);
    }

    const existing = packages[index];
    const updated: WorkPackage = {
      ...existing,
      assemblyCount: scope.assemblyCount,
      totalItems: scope.totalItems,
      updatedAt: new Date(),
    };

    const newPackages = [...packages];
    newPackages[index] = updated;
    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay(updated, 300);
  }

  /**
   * Delete a work package by ID.
   */
  deleteWorkPackage(id: string): Observable<boolean> {
    const packages = this.workPackagesSignal();
    const index = packages.findIndex((p) => p.id === id);

    if (index === -1) {
      return this.simulateDelay(false);
    }

    this.workPackagesSignal.set(packages.filter((p) => p.id !== id));
    return this.simulateDelay(true, 300);
  }

  /**
   * Add a group to a work package (mock page store). Viewer/fabrication uses NgRx separately.
   */
  createWorkPackageGroup(
    workPackageId: string,
    payload: { name: string; assemblyCount?: number; loosePartCount?: number }
  ): Observable<WorkPackageGroupSummary> {
    const now = new Date();
    const id = `wpg-page-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const summary: WorkPackageGroupSummary = {
      id,
      workPackageId,
      name: payload.name.trim(),
      assemblyCount: payload.assemblyCount ?? 0,
      loosePartCount: payload.loosePartCount ?? 0,
      createdAt: now,
      updatedAt: now,
    };

    this.workPackagesSignal.update((list) =>
      list.map((wp) => {
        if (wp.id !== workPackageId) return wp;
        const groups = [...(wp.groups ?? []), summary];
        return { ...wp, groups, groupCount: groups.length, updatedAt: now };
      })
    );

    return this.simulateDelay(summary, 400);
  }

  updateWorkPackageGroupName(
    workPackageId: string,
    groupId: string,
    name: string
  ): Observable<WorkPackageGroupSummary | undefined> {
    const now = new Date();
    let updatedSummary: WorkPackageGroupSummary | undefined;

    this.workPackagesSignal.update((list) =>
      list.map((wp) => {
        if (wp.id !== workPackageId) return wp;
        const groups = (wp.groups ?? []).map((g) => {
          if (g.id !== groupId) return g;
          updatedSummary = { ...g, name: name.trim(), updatedAt: now };
          return updatedSummary;
        });
        return { ...wp, groups, updatedAt: now };
      })
    );

    return this.simulateDelay(updatedSummary, 300);
  }

  deleteWorkPackageGroup(workPackageId: string, groupId: string): Observable<boolean> {
    const now = new Date();
    this.workPackagesSignal.update((list) =>
      list.map((wp) => {
        if (wp.id !== workPackageId) return wp;
        const groups = (wp.groups ?? []).filter((g) => g.id !== groupId);
        return { ...wp, groups, groupCount: groups.length, updatedAt: now };
      })
    );
    return this.simulateDelay(true, 300);
  }

  // ============================================
  // BULK OPERATIONS
  // ============================================

  /**
   * Release multiple packages to shop - sets isReleasedToShop flag
   * This makes WPs appear in the Prioritize view's Unassigned column
   */
  releaseToShop(ids: string[]): Observable<BulkActionResult> {
    const packages = this.workPackagesSignal();
    const successIds: string[] = [];
    const skippedIds: string[] = [];
    const now = new Date();

    const newPackages = packages.map((wp) => {
      if (!ids.includes(wp.id)) {
        return wp;
      }

      // Skip if already released
      if (isReleasedToShopStatus(wp.status)) {
        skippedIds.push(wp.id);
        return wp;
      }

      // A Due Date is required before releasing to the shop
      if (!wp.dueDate) {
        skippedIds.push(wp.id);
        return wp;
      }

      successIds.push(wp.id);
      return syncWorkPackageReleasedFlag({
        ...wp,
        releasedAt: now,
        releasedBy: 'Manager',
        status: 'Released to Shop',
        updatedAt: now,
      });
    });

    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay({
      successCount: successIds.length,
      skippedCount: skippedIds.length,
      successIds,
      skippedIds,
    });
  }

  /**
   * Release packages to shop and apply auto-assignment (routing rules) in one update.
   * WPs with no matching rules keep empty workAreaSlugs and appear in Unassigned.
   */
  releaseToShopAndAutoAssign(ids: string[]): Observable<ReleaseToShopAutoAssignResult> {
    const packages = this.workPackagesSignal();
    const successIds: string[] = [];
    const skippedIds: string[] = [];
    let autoAssignedCount = 0;
    let unassignedCount = 0;
    const now = new Date();

    const newPackages = packages.map((wp) => {
      if (!ids.includes(wp.id)) {
        return wp;
      }

      if (isReleasedToShopStatus(wp.status)) {
        skippedIds.push(wp.id);
        return wp;
      }

      if (!wp.dueDate) {
        skippedIds.push(wp.id);
        return wp;
      }

      successIds.push(wp.id);
      const workAreaSlugs = this.calculateAutoWorkAreaAssignments(wp);
      const workshopAssignments =
        workAreaSlugs.length > 0
          ? this.deriveWorkshopAssignments(workAreaSlugs, wp.workshopAssignments, now)
          : [];

      if (workAreaSlugs.length > 0) {
        autoAssignedCount += 1;
      } else {
        unassignedCount += 1;
      }

      return syncWorkPackageReleasedFlag({
        ...wp,
        releasedAt: now,
        releasedBy: 'Manager',
        status: 'Released to Shop',
        workAreaSlugs,
        workshopAssignments,
        updatedAt: now,
      });
    });

    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay<ReleaseToShopAutoAssignResult>({
      successCount: successIds.length,
      skippedCount: skippedIds.length,
      successIds,
      skippedIds,
      autoAssignedCount,
      unassignedCount,
    });
  }

  /**
   * Unrelease packages from shop - clears isReleasedToShop flag
   */
  unreleaseFromShop(ids: string[]): Observable<BulkActionResult> {
    const packages = this.workPackagesSignal();
    const successIds: string[] = [];
    const skippedIds: string[] = [];
    const now = new Date();

    const newPackages = packages.map((wp) => {
      if (!ids.includes(wp.id)) {
        return wp;
      }

      // Skip if not released
      if (!isReleasedToShopStatus(wp.status)) {
        skippedIds.push(wp.id);
        return wp;
      }

      successIds.push(wp.id);
      return syncWorkPackageReleasedFlag({
        ...wp,
        status: 'Ready for Fab',
        releasedAt: undefined,
        releasedBy: undefined,
        updatedAt: now,
      });
    });

    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay({
      successCount: successIds.length,
      skippedCount: skippedIds.length,
      successIds,
      skippedIds,
    });
  }

  /**
   * Put multiple packages on hold
   */
  putOnHold(ids: string[]): Observable<BulkActionResult> {
    const packages = this.workPackagesSignal();
    const successIds: string[] = [];
    const skippedIds: string[] = [];

    const newPackages = packages.map((wp) => {
      if (!ids.includes(wp.id)) {
        return wp;
      }

      // Hold works on any status
      successIds.push(wp.id);
      return {
        ...wp,
        isOnHold: true,
        updatedAt: new Date(),
      };
    });

    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay({
      successCount: successIds.length,
      skippedCount: skippedIds.length,
      successIds,
      skippedIds,
    });
  }

  /**
   * Bulk update status for multiple packages
   */
  bulkUpdateStatus(ids: string[], status: WorkPackageStatus): Observable<BulkActionResult> {
    const packages = this.workPackagesSignal();
    const successIds: string[] = [];
    const skippedIds: string[] = [];

    const newPackages = packages.map((wp) => {
      if (!ids.includes(wp.id)) {
        return wp;
      }

      successIds.push(wp.id);
      return syncWorkPackageReleasedFlag({
        ...wp,
        status,
        updatedAt: new Date(),
      });
    });

    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay({
      successCount: successIds.length,
      skippedCount: skippedIds.length,
      successIds,
      skippedIds,
    });
  }

  // ============================================
  // SPLIT AND MERGE OPERATIONS
  // ============================================

  /**
   * Split a work package into multiple copies (for assigning to different workshops)
   * Only available for unassigned WPs. Creates copies with same ID but isSplit flag.
   * @param id The WP ID to split
   * @param count Number of splits to create (default 2)
   */
  splitWorkPackage(id: string, count: number = 2): Observable<WorkPackage[]> {
    const packages = this.workPackagesSignal();
    const wp = packages.find((p) => p.id === id);

    if (!wp) {
      return this.simulateDelay([]);
    }

    // Can only split unassigned WPs
    if (wp.workshopAssignments.length > 0) {
      return this.simulateDelay([wp]);
    }

    const now = new Date();
    const originalId = wp.isSplit ? wp.splitFromId! : wp.id;
    const splits: WorkPackage[] = [];

    for (let i = 0; i < count; i++) {
      splits.push({
        ...wp,
        id: `${originalId}-S${i + 1}`,
        packageId: wp.packageId,
        workAreaSlugs: [],
        isSplit: true,
        splitFromId: originalId,
        estimatedHoursByWorkArea: {},
        updatedAt: now,
      });
    }

    // Remove original and add splits
    const newPackages = packages.filter((p) => p.id !== id);
    newPackages.push(...splits);
    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay(splits);
  }

  /**
   * Merge split work packages back into a single WP
   * Only works for WPs that share the same splitFromId
   * @param ids Array of split WP IDs to merge
   */
  mergeWorkPackages(ids: string[]): Observable<WorkPackage | undefined> {
    const packages = this.workPackagesSignal();
    const toMerge = packages.filter((p) => ids.includes(p.id));

    if (toMerge.length < 2) {
      return this.simulateDelay(undefined);
    }

    // Verify all are splits from the same original
    const originalId = toMerge[0].splitFromId || toMerge[0].id;
    const allFromSame = toMerge.every((wp) => (wp.splitFromId || wp.id) === originalId && wp.isSplit);

    if (!allFromSame) {
      return this.simulateDelay(undefined);
    }

    // Create merged WP — restore the original ID
    const now = new Date();
    const merged: WorkPackage = {
      ...toMerge[0],
      id: originalId,
      packageId: toMerge[0].packageId,
      isSplit: false,
      splitFromId: undefined,
      workAreaSlugs: [],
      workshopAssignments: [],
      updatedAt: now,
    };

    // Remove splits and add merged
    const newPackages = packages.filter((p) => !ids.includes(p.id));
    newPackages.push(merged);
    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay(merged);
  }

  /**
   * Get all split siblings of a work package (for highlighting in UI)
   */
  getSplitSiblings(id: string): WorkPackage[] {
    const packages = this.workPackagesSignal();
    const wp = packages.find((p) => p.id === id);

    if (!wp || !wp.isSplit) {
      return [];
    }

    const originalId = wp.splitFromId || wp.id;
    return packages.filter((p) => p.id !== id && p.isSplit && (p.splitFromId || p.id) === originalId);
  }

  // ============================================
  // AUTO-ASSIGNMENT LOGIC
  // ============================================

  /**
   * Auto-assign a work package to work area(s) based on materials and tags.
   * The workshop assignment is derived automatically from the work area.
   *
   * Rules:
   * 1. Hanger/Support tags → hangers work area
   * 2. Copper material → copper work area
   * 3. PVC material → pvc work area
   * 4. Threading tags → carbon steel work area
   * 5. Welding tags → carbon steel work area
   * 6. Duct/HVAC with Aluminum → duct work area
   * 7. Default (Carbon/Stainless/Malleable/Alloy) → carbon steel work area
   */
  autoAssign(id: string): Observable<WorkPackage | undefined> {
    const packages = this.workPackagesSignal();
    const index = packages.findIndex((p) => p.id === id);

    if (index === -1) {
      return this.simulateDelay(undefined);
    }

    const wp = packages[index];
    const workAreaSlugs = this.calculateAutoWorkAreaAssignments(wp);

    if (workAreaSlugs.length === 0) {
      return this.simulateDelay(wp);
    }

    const now = new Date();
    const workshopAssignments = this.deriveWorkshopAssignments(workAreaSlugs, wp.workshopAssignments, now);

    const updated = {
      ...wp,
      workAreaSlugs,
      workshopAssignments,
      updatedAt: now,
    };

    const newPackages = [...packages];
    newPackages[index] = updated;
    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay(updated);
  }

  /**
   * Auto-assign all unassigned released packages based on their tags/materials.
   * Only processes WPs that are released to shop but have no work area assignments.
   */
  autoAssignAll(): Observable<BulkActionResult> {
    const packages = this.workPackagesSignal();
    const successIds: string[] = [];
    const skippedIds: string[] = [];
    const now = new Date();

    const newPackages = packages.map((wp) => {
      if (wp.isReleasedToShop && (!wp.workAreaSlugs || wp.workAreaSlugs.length === 0)) {
        const workAreaSlugs = this.calculateAutoWorkAreaAssignments(wp);

        if (workAreaSlugs.length > 0) {
          successIds.push(wp.id);
          return {
            ...wp,
            workAreaSlugs,
            workshopAssignments: this.deriveWorkshopAssignments(workAreaSlugs, wp.workshopAssignments, now),
            updatedAt: now,
          };
        }
      }

      skippedIds.push(wp.id);
      return wp;
    });

    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay({
      successCount: successIds.length,
      skippedCount: skippedIds.length,
      successIds,
      skippedIds,
    });
  }

  /**
   * Auto-assign specific WP IDs
   */
  autoAssignSelected(ids: string[]): Observable<BulkActionResult> {
    const packages = this.workPackagesSignal();
    const successIds: string[] = [];
    const skippedIds: string[] = [];
    const now = new Date();

    const newPackages = packages.map((wp) => {
      if (!ids.includes(wp.id)) {
        return wp;
      }

      if (!wp.workAreaSlugs || wp.workAreaSlugs.length === 0) {
        const workAreaSlugs = this.calculateAutoWorkAreaAssignments(wp);

        if (workAreaSlugs.length > 0) {
          successIds.push(wp.id);
          return {
            ...wp,
            workAreaSlugs,
            workshopAssignments: this.deriveWorkshopAssignments(workAreaSlugs, wp.workshopAssignments, now),
            updatedAt: now,
          };
        }
      }

      skippedIds.push(wp.id);
      return wp;
    });

    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay({
      successCount: successIds.length,
      skippedCount: skippedIds.length,
      successIds,
      skippedIds,
    });
  }

  /**
   * Calculate work area assignments based on per-work-area rules first, then global rules.
   */
  calculateAutoWorkAreaAssignments(wp: WorkPackage): string[] {
    const workAreas = new Set<string>();
    const tags = wp.tags.map((t) => t.toLowerCase());
    const materials = wp.materials;

    const perAreaRules = this.shopStructure.allWorkAreas().flatMap((wa) =>
      (wa.routingRules ?? []).filter((rule) => rule.enabled)
    );
    const globalRules = this.shopStructure.enabledRoutingRules();
    const rules = perAreaRules.length > 0 ? perAreaRules : globalRules;

    for (const rule of rules) {
      if (rule.conditionType === 'material') {
        if (materials.includes(rule.conditionValue as Material)) {
          workAreas.add(rule.targetWorkAreaSlug);
        }
      } else if (rule.conditionType === 'tag') {
        if (tags.some((t) => t.includes(rule.conditionValue.toLowerCase()))) {
          workAreas.add(rule.targetWorkAreaSlug);
        }
      }
    }

    if (workAreas.size === 0) {
      const defaultMetals: Material[] = ['Carbon', 'Stainless', 'Malleable', 'Alloy'];
      if (materials.some((m) => defaultMetals.includes(m))) {
        workAreas.add('carbon-steel');
      }
    }

    return Array.from(workAreas);
  }

  updateDepartmentStatus(workPackageId: string, departmentStatus: WorkPackageDepartmentStatus): void {
    this.workPackagesSignal.update((packages) =>
      packages.map((wp) => (wp.id === workPackageId ? { ...wp, departmentStatus, updatedAt: new Date() } : wp))
    );
  }

  /**
   * Derive workshop assignments from work area slugs.
   * Since work areas are strictly nested under workshops, we look up the
   * parent workshop for each assigned work area.
   */
  private deriveWorkshopAssignments(
    workAreaSlugs: string[],
    existingAssignments: WorkshopAssignment[],
    now: Date
  ): WorkshopAssignment[] {
    const workshopSlugsSet = new Set<string>();
    for (const waSlug of workAreaSlugs) {
      const parentWs = this.shopStructure.getWorkshopForWorkArea(waSlug);
      if (parentWs) {
        workshopSlugsSet.add(parentWs.slug);
      }
    }

    return Array.from(workshopSlugsSet).map((slug) => {
      const existing = existingAssignments.find((a) => a.workshopSlug === slug);
      return existing ?? { workshopSlug: slug, assignedAt: now };
    });
  }

  // ============================================
  // HELPER METHODS
  // ============================================

  /**
   * Apply filters to work packages
   */
  private applyFilters(packages: WorkPackage[], filter: WorkPackageFilter): WorkPackage[] {
    let result = packages;

    // Project filter (single or array)
    if (filter.projectId) {
      result = result.filter((wp) => wp.projectId === filter.projectId);
    } else if (filter.projectIds && filter.projectIds.length > 0) {
      result = result.filter((wp) => filter.projectIds!.includes(wp.projectId));
    }

    // Project metadata filters (resolve via projectId → Project)
    if (filter.projectTypes?.length) {
      result = result.filter((wp) => {
        const proj = this.getProjectById(wp.projectId);
        return proj?.projectType && filter.projectTypes!.includes(proj.projectType);
      });
    }
    if (filter.generalContractors?.length) {
      result = result.filter((wp) => {
        const proj = this.getProjectById(wp.projectId);
        return proj?.generalContractor && filter.generalContractors!.includes(proj.generalContractor);
      });
    }
    if (filter.projectManagers?.length) {
      result = result.filter((wp) => {
        const proj = this.getProjectById(wp.projectId);
        return proj?.projectManager && filter.projectManagers!.includes(proj.projectManager);
      });
    }
    if (filter.foremen?.length) {
      result = result.filter((wp) => {
        const proj = this.getProjectById(wp.projectId);
        return proj?.foreman && filter.foremen!.includes(proj.foreman);
      });
    }
    if (filter.superintendents?.length) {
      result = result.filter((wp) => {
        const proj = this.getProjectById(wp.projectId);
        return proj?.superintendent && filter.superintendents!.includes(proj.superintendent);
      });
    }

    // Workshop filter (single or array)
    if (filter.workshopSlug) {
      result = result.filter((wp) => wp.workshopAssignments.some((a) => a.workshopSlug === filter.workshopSlug));
    } else if (filter.workshopSlugs && filter.workshopSlugs.length > 0) {
      result = result.filter((wp) =>
        wp.workshopAssignments.some((a) => filter.workshopSlugs!.includes(a.workshopSlug))
      );
    }

    // Work area filter
    if (filter.workAreaSlugs && filter.workAreaSlugs.length > 0) {
      result = result.filter((wp) => wp.workAreaSlugs?.some((slug) => filter.workAreaSlugs!.includes(slug)));
    }

    if (filter.statuses && filter.statuses.length > 0) {
      result = result.filter((wp) => filter.statuses!.includes(wp.status));
    }

    if (filter.materials && filter.materials.length > 0) {
      result = result.filter((wp) => wp.materials.some((m) => filter.materials!.includes(m)));
    }

    if (filter.tags && filter.tags.length > 0) {
      result = result.filter((wp) => wp.tags.some((t) => filter.tags!.includes(t)));
    }

    if (filter.hasGroups === true) {
      result = result.filter((wp) => (wp.groupCount ?? 0) > 0);
    }

    if (filter.groupNames && filter.groupNames.length > 0) {
      const terms = filter.groupNames.map((t) => t.toLowerCase());
      result = result.filter((wp) =>
        wp.groups?.some((g) => terms.some((term) => g.name.toLowerCase().includes(term))) ?? false
      );
    }

    if (filter.searchTerm) {
      const term = filter.searchTerm.toLowerCase();
      result = result.filter(
        (wp) =>
          wp.name.toLowerCase().includes(term) ||
          wp.packageId.toLowerCase().includes(term) ||
          this.getProjectById(wp.projectId)?.name.toLowerCase().includes(term) ||
          wp.tags.some((t) => t.toLowerCase().includes(term)) ||
          wp.description?.toLowerCase().includes(term) ||
          wp.status.toLowerCase().includes(term) ||
          wp.workshopAssignments.some((a) =>
            this.shopStructure.getWorkshopName(a.workshopSlug).toLowerCase().includes(term)
          ) ||
          wp.workAreaSlugs?.some((slug) =>
            this.shopStructure.getWorkAreaName(slug).toLowerCase().includes(term)
          ) ||
          wp.materials.some((m) => m.toLowerCase().includes(term))
      );
    }

    // Package ID specific filter (partial match, case-insensitive)
    if (filter.packageIdSearch) {
      const packageIdTerm = filter.packageIdSearch.toLowerCase();
      result = result.filter((wp) => wp.packageId.toLowerCase().includes(packageIdTerm));
    }

    if (filter.dueDateRange && filter.dueDateRange !== 'all') {
      const now = new Date();

      switch (filter.dueDateRange) {
        case 'overdue':
          result = result.filter((wp) => wp.needByDate < now && wp.status !== 'Completed');
          break;
        case 'today': {
          const endOfDay = new Date(now);
          endOfDay.setHours(23, 59, 59, 999);
          result = result.filter((wp) => wp.needByDate >= now && wp.needByDate <= endOfDay);
          break;
        }
        case 'this-week': {
          const startOfWeek = new Date(now);
          const day = startOfWeek.getDay();
          startOfWeek.setDate(startOfWeek.getDate() - day + (day === 0 ? -6 : 1));
          startOfWeek.setHours(0, 0, 0, 0);
          const endOfWeek = new Date(startOfWeek);
          endOfWeek.setDate(endOfWeek.getDate() + 6);
          endOfWeek.setHours(23, 59, 59, 999);
          result = result.filter(
            (wp) => wp.needByDate >= startOfWeek && wp.needByDate <= endOfWeek && wp.status !== 'Completed'
          );
          break;
        }
        case 'next-week': {
          const nextWeekStart = new Date(now);
          const d = nextWeekStart.getDay();
          nextWeekStart.setDate(nextWeekStart.getDate() - d + (d === 0 ? -6 : 1) + 7);
          nextWeekStart.setHours(0, 0, 0, 0);
          const nextWeekEnd = new Date(nextWeekStart);
          nextWeekEnd.setDate(nextWeekEnd.getDate() + 6);
          nextWeekEnd.setHours(23, 59, 59, 999);
          result = result.filter((wp) => wp.needByDate >= nextWeekStart && wp.needByDate <= nextWeekEnd);
          break;
        }
        case 'this-month': {
          const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
          const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
          result = result.filter((wp) => wp.needByDate >= monthStart && wp.needByDate <= monthEnd);
          break;
        }
        default: {
          let maxDate: Date;
          if (filter.dueDateRange === '7days') {
            maxDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
          } else if (filter.dueDateRange === '30days') {
            maxDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
          } else {
            maxDate = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
          }
          result = result.filter((wp) => wp.needByDate <= maxDate);
          break;
        }
      }
    }

    // Custom date range filter (needByDateFrom/needByDateTo)
    if (filter.needByDateFrom) {
      const fromDate = new Date(filter.needByDateFrom);
      if (!isNaN(fromDate.getTime())) {
        // Set to start of day for inclusive filtering
        fromDate.setHours(0, 0, 0, 0);
        result = result.filter((wp) => wp.needByDate >= fromDate);
      }
    }

    if (filter.needByDateTo) {
      const toDate = new Date(filter.needByDateTo);
      if (!isNaN(toDate.getTime())) {
        // Set to end of day for inclusive filtering
        toDate.setHours(23, 59, 59, 999);
        result = result.filter((wp) => wp.needByDate <= toDate);
      }
    }

    // VDC Due Date range filter
    if (filter.vdcDueDateFrom) {
      const fromDate = new Date(filter.vdcDueDateFrom);
      if (!isNaN(fromDate.getTime())) {
        fromDate.setHours(0, 0, 0, 0);
        result = result.filter((wp) => wp.vdcDueDate && wp.vdcDueDate >= fromDate);
      }
    }
    if (filter.vdcDueDateTo) {
      const toDate = new Date(filter.vdcDueDateTo);
      if (!isNaN(toDate.getTime())) {
        toDate.setHours(23, 59, 59, 999);
        result = result.filter((wp) => wp.vdcDueDate && wp.vdcDueDate <= toDate);
      }
    }

    // Fabrication Start Date range filter
    if (filter.fabricationStartDateFrom) {
      const fromDate = new Date(filter.fabricationStartDateFrom);
      if (!isNaN(fromDate.getTime())) {
        fromDate.setHours(0, 0, 0, 0);
        result = result.filter((wp) => wp.fabricationStartDate && wp.fabricationStartDate >= fromDate);
      }
    }
    if (filter.fabricationStartDateTo) {
      const toDate = new Date(filter.fabricationStartDateTo);
      if (!isNaN(toDate.getTime())) {
        toDate.setHours(23, 59, 59, 999);
        result = result.filter((wp) => wp.fabricationStartDate && wp.fabricationStartDate <= toDate);
      }
    }

    // Filter by released to shop status
    if (filter.isReleasedToShop !== undefined) {
      result = result.filter((wp) => wp.isReleasedToShop === filter.isReleasedToShop);
    }

    if (filter.isOnHold !== undefined) {
      result = result.filter((wp) => wp.isOnHold === filter.isOnHold);
    }

    if (filter.isAtRisk !== undefined) {
      result = result.filter((wp) => wp.isAtRisk === filter.isAtRisk);
    }

    // Filter by assignment status (has work area or workshop assignments)
    if (filter.isAssigned !== undefined) {
      if (filter.isAssigned) {
        result = result.filter(
          (wp) => (wp.workAreaSlugs && wp.workAreaSlugs.length > 0) || wp.workshopAssignments.length > 0
        );
      } else {
        result = result.filter(
          (wp) => (!wp.workAreaSlugs || wp.workAreaSlugs.length === 0) && wp.workshopAssignments.length === 0
        );
      }
    }

    return result;
  }

  /**
   * Reorder priorities after a priority change
   */
  private reorderPriorities(packages: WorkPackage[], changedId: string, newPriority: number): void {
    // Sort by current priority
    packages.sort((a, b) => a.priority - b.priority);

    // Reassign sequential priorities
    let priority = 1;
    packages.forEach((wp) => {
      if (wp.id === changedId) {
        wp.priority = newPriority;
      } else {
        if (priority === newPriority) {
          priority++;
        }
        wp.priority = priority;
        priority++;
      }
    });
  }
}
