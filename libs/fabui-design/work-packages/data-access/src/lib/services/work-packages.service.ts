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
  canSplitWorkPackageOnBoard,
  isWorkPackageUnassignedOnBoard,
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
  shiftFabWorkPackageDates,
} from '@hcworkspace/fabui-design/shared/data-access';
import { MOCK_PROJECTS } from '../mock-data/work-packages.mock';
import { WORK_PACKAGE_SEED_PROFILES } from '../mock-data/work-package-seed-profiles';
import { ShopStructureService } from './shop-structure.service';
// eslint-disable-next-line @nx/enforce-module-boundaries -- localAuthBypass fast-path mirrors mock-database.data.ts precedent
import { environment } from 'apps/fabui-design/src/environments/environment';
import { mapFabItemToWorkPackage } from '../utils/map-fab-item-to-work-package';
import { applyWorkPackageFilters } from '../utils/apply-work-package-filters';
import { reorderWorkAreaPriorities } from '../utils/reorder-work-area-priorities';

/**
 * Filter criteria for work packages
 */
export type DueDateRange =
  | 'all'
  | '7days'
  | '10days'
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
        const mapped = mapFabItemToWorkPackage(
          shiftFabWorkPackageDates(fabWp),
          seed.projectId,
          seed.assemblies
        );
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
  private readonly visiblePrototypeProjectIds$ = toObservable(this.visiblePrototypeProjectIds);

  constructor() {
    const raw = WorkPackagesService.buildInitialWorkPackagesFromRegistry();
    this.workPackagesSignal.set(
      this.autoRouteAndSplit(this.applyPrototypeSeedProfiles(raw))
    );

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

  /** Table, home, and project-details views — one row per logical WP (no split portions). */
  private packagesForList(packages: WorkPackage[]): WorkPackage[] {
    return packages.filter((wp) => !wp.isSplit);
  }

  /** Prioritization board — split portions only; originals that were split are hidden. */
  private packagesForBoard(packages: WorkPackage[]): WorkPackage[] {
    const splitOriginalIds = new Set(
      packages.filter((wp) => wp.isSplit && wp.splitFromId).map((wp) => wp.splitFromId as string)
    );
    return packages.filter((wp) => !splitOriginalIds.has(wp.id));
  }

  private getVisibleProjectIds$(): Observable<ReadonlySet<string>> {
    const current = this.visiblePrototypeProjectIds();
    if (current !== undefined) {
      return of(current);
    }

    return this.visiblePrototypeProjectIds$.pipe(
      filter((ids): ids is ReadonlySet<string> => ids !== undefined),
      take(1)
    );
  }

  /**
   * Prototype seed: apply curated status/progress profiles, then auto-release remaining pipe-shop drafts.
   * Work area assignment is handled by autoRouteAndSplit().
   */
  private applyPrototypeSeedProfiles(packages: WorkPackage[]): WorkPackage[] {
    const now = new Date();
    return packages.map((wp) => {
      const profile = WORK_PACKAGE_SEED_PROFILES[wp.id];
      if (profile) {
        const released = isReleasedToShopStatus(profile.status);
        return syncWorkPackageReleasedFlag({
          ...wp,
          status: profile.status,
          isOnHold: profile.isOnHold ?? false,
          isAtRisk: profile.isAtRisk ?? false,
          progress: profile.progress ?? wp.progress,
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

      return syncWorkPackageReleasedFlag({
        ...wp,
        status: 'Released to Shop',
        releasedAt: now,
        releasedBy: 'Prototype',
        departmentStatus: this.seedDemoDepartmentStatus(wp.id),
        isOnHold: false,
        isAtRisk: false,
      });
    });
  }

  /**
   * Route work packages to work areas from materials/tags, splitting when multiple areas match.
   */
  private autoRouteAndSplit(packages: WorkPackage[]): WorkPackage[] {
    const result: WorkPackage[] = [];
    const now = new Date();

    for (const wp of packages) {
      const workAreaSlugs = this.calculateAutoWorkAreaAssignments(wp);

      if (workAreaSlugs.length <= 1) {
        const workshopAssignments =
          workAreaSlugs.length > 0
            ? this.deriveWorkshopAssignments(workAreaSlugs, wp.workshopAssignments, now)
            : [];
        result.push(syncWorkPackageReleasedFlag({ ...wp, workAreaSlugs, workshopAssignments }));
      } else {
        const allWorkshopAssignments = this.deriveWorkshopAssignments(
          workAreaSlugs,
          wp.workshopAssignments,
          now
        );
        result.push(
          syncWorkPackageReleasedFlag({
            ...wp,
            workAreaSlugs,
            workshopAssignments: allWorkshopAssignments,
          })
        );

        workAreaSlugs.forEach((slug, index) => {
          const workshopAssignments = this.deriveWorkshopAssignments(
            [slug],
            wp.workshopAssignments,
            now
          );
          result.push(
            syncWorkPackageReleasedFlag({
              ...wp,
              id: `${wp.id}-S${index + 1}`,
              workAreaSlugs: [slug],
              workshopAssignments,
              isSplit: true,
              splitFromId: wp.id,
              estimatedHoursByWorkArea: {},
              updatedAt: now,
            })
          );
        });
      }
    }

    return result;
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
  readonly workPackagesForList = computed(() => this.packagesForList(this.gatedPackagesSnapshot()));
  readonly workPackagesForBoard = computed(() => this.packagesForBoard(this.gatedPackagesSnapshot()));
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
        let packages = this.packagesForList([...this.gatedPackagesSnapshot()]);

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
        let packages = this.packagesForList([...this.gatedPackagesSnapshot()]);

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
   * Reorder priorities within a work area column after board drag-and-drop.
   * Permutes existing priority slots so other columns are unaffected.
   */
  reorderPrioritiesInWorkArea(workAreaSlug: string, orderedIds: string[]): Observable<void> {
    const packages = this.workPackagesSignal();
    const reordered = reorderWorkAreaPriorities(packages, workAreaSlug, orderedIds);

    if (reordered !== packages) {
      this.workPackagesSignal.set(reordered);
    }

    return this.simulateDelay(undefined);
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
   * Split a work package into multiple copies (for assigning to different workshops).
   * - Unsplit WP: creates `count` portions (default 2).
   * - Existing split portion: adds one more sibling to the group.
   */
  splitWorkPackage(id: string, count: number = 2): Observable<WorkPackage[]> {
    const packages = this.workPackagesSignal();
    const wp = packages.find((p) => p.id === id);

    if (!wp) {
      return this.simulateDelay([]);
    }

    if (wp.isSplit && wp.splitFromId) {
      return this.addSplitPortion(wp);
    }

    const boardWorkAreaSlugs = new Set(this.shopStructure.selectedWorkAreas().map((wa) => wa.slug));
    if (!canSplitWorkPackageOnBoard(wp, boardWorkAreaSlugs)) {
      return this.simulateDelay([]);
    }

    const now = new Date();
    const originalId = wp.id;
    const splits: WorkPackage[] = [];

    for (let i = 0; i < count; i++) {
      splits.push(this.createSplitPortion(wp, originalId, i + 1, now));
    }

    const newPackages = [...packages, ...splits];
    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay(splits);
  }

  /** Add another portion to an existing split group. */
  private addSplitPortion(wp: WorkPackage): Observable<WorkPackage[]> {
    const originalId = wp.splitFromId;
    if (!originalId) {
      return this.simulateDelay([]);
    }

    const packages = this.workPackagesSignal();
    const siblings = packages.filter((p) => p.isSplit && p.splitFromId === originalId);
    if (siblings.length === 0) {
      return this.simulateDelay([]);
    }

    const boardWorkAreaSlugs = new Set(this.shopStructure.selectedWorkAreas().map((wa) => wa.slug));
    const allUnassignedOnBoard = siblings.every((portion) =>
      isWorkPackageUnassignedOnBoard(portion, boardWorkAreaSlugs)
    );
    if (!allUnassignedOnBoard) {
      return this.simulateDelay([]);
    }

    const nextIndex = siblings.length + 1;
    const now = new Date();
    const newPortion = this.createSplitPortion(siblings[0], originalId, nextIndex, now);
    const newPackages = [...packages, newPortion];
    this.workPackagesSignal.set(newPackages);

    return this.simulateDelay(newPackages.filter((p) => p.isSplit && p.splitFromId === originalId));
  }

  private createSplitPortion(
    source: WorkPackage,
    originalId: string,
    portionIndex: number,
    updatedAt: Date
  ): WorkPackage {
    return {
      ...source,
      id: `${originalId}-S${portionIndex}`,
      packageId: source.packageId,
      workAreaSlugs: [],
      workshopAssignments: [],
      isSplit: true,
      splitFromId: originalId,
      estimatedHoursByWorkArea: {},
      updatedAt,
    };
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

    const now = new Date();
    const existingOriginal = packages.find((p) => p.id === originalId && !p.isSplit);
    const merged: WorkPackage = {
      ...(existingOriginal ?? toMerge[0]),
      id: originalId,
      packageId: toMerge[0].packageId,
      isSplit: false,
      splitFromId: undefined,
      workAreaSlugs: [],
      workshopAssignments: [],
      updatedAt: now,
    };

    const newPackages = packages
      .filter((p) => !ids.includes(p.id))
      .filter((p) => !(p.isSplit && p.splitFromId === originalId))
      .filter((p) => p.id !== originalId);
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
    return applyWorkPackageFilters(packages, filter, {
      getProjectById: (id) => this.getProjectById(id),
      getWorkshopName: (slug) => this.shopStructure.getWorkshopName(slug),
      getWorkAreaName: (slug) => this.shopStructure.getWorkAreaName(slug),
    });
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
