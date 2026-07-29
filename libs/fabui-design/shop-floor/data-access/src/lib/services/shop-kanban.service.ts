import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ShopStructureService,
  WorkPackage,
  WorkPackagesService,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { AssemblyFacade } from '@hcworkspace/fabui-design/shared/data-access';
import { CheckpointService } from './checkpoint.service';
import { ShopSessionService } from './shop-session.service';
import { getWorkPackageUnitCheckpoint } from '../mock-data/shop-status-seed';
import { ShopKanbanColumn, ShopKanbanTile } from '../models/shop-kanban.model';
import { Department } from '../models/checkpoint.model';
import { ShopFilterPreferences } from '../models/shop-session.model';

@Injectable({ providedIn: 'root' })
export class ShopKanbanService {
  private readonly workPackagesService = inject(WorkPackagesService);
  private readonly shopStructure = inject(ShopStructureService);
  private readonly checkpointService = inject(CheckpointService);
  private readonly sessionService = inject(ShopSessionService);
  private readonly assemblyFacade = inject(AssemblyFacade);
  private readonly allAssemblies = toSignal(this.assemblyFacade.allAssemblies$, { initialValue: [] });

  readonly columns = computed<ShopKanbanColumn[]>(() => {
    const filters = this.sessionService.currentFilters();
    const checkpointId = this.resolveCheckpointId(filters);
    const scopedCheckpointIds = this.getScopedCheckpointIds(filters.workAreaSlug, filters.department);
    const tiles = this.getFilteredTiles(filters, checkpointId, scopedCheckpointIds);
    return [
      { id: 'Queue', label: 'Queue', tiles: tiles.filter((tile) => tile.queuedAssemblies > 0) },
      { id: 'InProgress', label: 'In Progress', tiles: tiles.filter((tile) => tile.inProgressAssemblies > 0) },
      {
        id: 'Done',
        label: 'Done',
        tiles: this.filterDoneByWindow(
          tiles.filter((tile) => tile.doneAssemblies > 0),
          filters.doneWindow
        ),
      },
    ];
  });

  private getFilteredTiles(
    filters: ShopFilterPreferences,
    checkpointId: string,
    scopedCheckpointIds: string[]
  ): ShopKanbanTile[] {
    const normalizedTerm = filters.searchTerm.trim().toLowerCase();
    return this.workPackagesService
      .workPackagesForList()
      .filter((workPackage) => workPackage.isReleasedToShop)
      .filter((workPackage) =>
        filters.workshopSlug === 'all'
          ? true
          : workPackage.workshopAssignments.some((a) => a.workshopSlug === filters.workshopSlug)
      )
      .filter((workPackage) =>
        filters.workAreaSlug === 'all' ? true : workPackage.workAreaSlugs.includes(filters.workAreaSlug)
      )
      .filter((workPackage) =>
        normalizedTerm.length === 0
          ? true
          : workPackage.name.toLowerCase().includes(normalizedTerm) ||
            workPackage.packageId.toLowerCase().includes(normalizedTerm)
      )
      .map((workPackage) => this.buildTile(workPackage, checkpointId, scopedCheckpointIds, filters.workAreaSlug))
      .filter(
        (tile) => tile.queuedAssemblies + tile.inProgressAssemblies + tile.doneAssemblies + tile.holdAssemblies > 0
      )
      .filter((tile) => this.matchesDepartmentFilter(tile, filters.department, checkpointId));
  }

  private resolveCheckpointId(filters: ShopFilterPreferences): string {
    if (filters.checkpointId === 'all') return 'all';
    const options = this.getScopedCheckpointIds(filters.workAreaSlug, filters.department);
    if (options.includes(filters.checkpointId)) {
      return filters.checkpointId;
    }
    return 'all';
  }

  private getScopedCheckpoints(workAreaSlug: string, department: ShopFilterPreferences['department']) {
    let checkpoints =
      workAreaSlug === 'all'
        ? this.checkpointService.enabledCheckpoints()
        : this.checkpointService.getCheckpointListForWorkArea(workAreaSlug);
    if (department !== 'all') {
      checkpoints = checkpoints.filter((cp) => cp.department === department);
    }
    return checkpoints;
  }

  private getScopedCheckpointIds(workAreaSlug: string, department: ShopFilterPreferences['department']): string[] {
    return this.getScopedCheckpoints(workAreaSlug, department).map((cp) => cp.id);
  }

  private matchesDepartmentFilter(
    tile: ShopKanbanTile,
    department: ShopFilterPreferences['department'],
    checkpointId: string
  ): boolean {
    if (department === 'all' || checkpointId === 'all') return true;
    const checkpoint = this.checkpointService.checkpoints().find((cp) => cp.id === checkpointId);
    return checkpoint?.department === department;
  }

  private buildTile(
    workPackage: WorkPackage,
    checkpointId: string,
    scopedCheckpointIds: string[],
    workAreaSlug: string
  ): ShopKanbanTile {
    const assemblies = this.allAssemblies().filter((assembly) => assembly.workPackageId === workPackage.id);
    let queuedAssemblies = 0;
    let inProgressAssemblies = 0;
    let doneAssemblies = 0;
    let holdAssemblies = 0;
    let lastCompletedAt: string | undefined;

    if (assemblies.length > 0) {
      for (const assembly of assemblies) {
        const effectiveCheckpointId =
          checkpointId === 'all'
            ? this.resolveAssemblyCheckpoint(assembly.id, workPackage, workAreaSlug, scopedCheckpointIds)
            : checkpointId;
        if (!effectiveCheckpointId) continue;

        const status = this.checkpointService.getAssemblyStatus(assembly.id, effectiveCheckpointId);
        if (status.status === 'Queued') queuedAssemblies += 1;
        if (status.status === 'InProgress') inProgressAssemblies += 1;
        if (status.status === 'Complete') doneAssemblies += 1;
        if (status.status === 'Hold') holdAssemblies += 1;
        if (status.completedAt && (!lastCompletedAt || status.completedAt > lastCompletedAt)) {
          lastCompletedAt = status.completedAt;
        }
      }
    } else {
      const unitCheckpoint = getWorkPackageUnitCheckpoint(workPackage.id);
      if (unitCheckpoint) {
        const currentCheckpointId = unitCheckpoint.checkpointId;
        const inScope = scopedCheckpointIds.length === 0 || scopedCheckpointIds.includes(currentCheckpointId);
        const effectiveCheckpointId = checkpointId === 'all' ? (inScope ? currentCheckpointId : null) : checkpointId;
        const matchesUnit =
          effectiveCheckpointId === currentCheckpointId &&
          inScope &&
          (checkpointId === 'all' || checkpointId === currentCheckpointId);

        if (matchesUnit) {
          const status = unitCheckpoint.status;
          if (status === 'Queued') queuedAssemblies = 1;
          if (status === 'InProgress') inProgressAssemblies = 1;
          if (status === 'Complete') {
            doneAssemblies = 1;
            lastCompletedAt = unitCheckpoint.completedAt;
          }
          if (status === 'Hold') holdAssemblies = 1;
        }
      } else {
        const s = workPackage.status;
        if (s === 'Completed') {
          doneAssemblies = 1;
          lastCompletedAt = workPackage.releasedAt?.toISOString();
        } else if (s === 'In Progress') {
          inProgressAssemblies = 1;
        } else if (workPackage.isOnHold) {
          holdAssemblies = 1;
        } else {
          queuedAssemblies = 1;
        }
      }
    }

    const departments: Department[] =
      assemblies.length > 0
        ? this.checkpointService
            .checkpoints()
            .filter((checkpoint) =>
              assemblies.some(
                (assembly) => this.checkpointService.getAssemblyStatus(assembly.id, checkpoint.id).status !== 'Queued'
              )
            )
            .map((checkpoint) => checkpoint.department)
        : (() => {
            const unit = getWorkPackageUnitCheckpoint(workPackage.id);
            if (!unit) return [];
            const checkpoint = this.checkpointService.checkpoints().find((cp) => cp.id === unit.checkpointId);
            return checkpoint ? [checkpoint.department] : [];
          })();

    const project = this.workPackagesService.getProjectById(workPackage.projectId);

    return {
      workPackage,
      projectName: project?.name ?? workPackage.projectId,
      projectColor: project?.color ?? '#0063a3',
      queuedAssemblies,
      inProgressAssemblies,
      doneAssemblies,
      holdAssemblies,
      lastCompletedAt,
      departments: Array.from(new Set(departments)),
    };
  }

  private resolveAssemblyCheckpoint(
    assemblyId: string,
    workPackage: WorkPackage,
    workAreaFilterSlug: string,
    scopedCheckpointIds: string[]
  ): string | null {
    if (scopedCheckpointIds.length === 0) return null;

    const workAreaSlugs = workAreaFilterSlug !== 'all' ? [workAreaFilterSlug] : workPackage.workAreaSlugs;

    for (const slug of workAreaSlugs) {
      const workArea = this.shopStructure.getWorkAreaBySlug(slug);
      if (!workArea) continue;
      const current = this.checkpointService.getCurrentCheckpointForAssembly(assemblyId, workArea.id);
      if (current && scopedCheckpointIds.includes(current)) {
        return current;
      }
    }

    const statusPriority = ['InProgress', 'Hold', 'Complete', 'Queued'] as const;
    for (const status of statusPriority) {
      for (const checkpointId of scopedCheckpointIds) {
        if (this.checkpointService.getAssemblyStatus(assemblyId, checkpointId).status === status) {
          return checkpointId;
        }
      }
    }

    return scopedCheckpointIds[0] ?? null;
  }

  private filterDoneByWindow(tiles: ShopKanbanTile[], window: 'today' | '3d' | '7d' | 'all'): ShopKanbanTile[] {
    if (window === 'all') return tiles;
    const maxAgeDays = window === 'today' ? 1 : window === '3d' ? 3 : 7;
    const minDate = new Date();
    minDate.setDate(minDate.getDate() - maxAgeDays);
    return tiles.filter((tile) => (tile.lastCompletedAt ? new Date(tile.lastCompletedAt) >= minDate : false));
  }

  readonly workshopOptions = computed(() => [
    { value: 'all', label: 'All workshops' },
    ...this.shopStructure.workshops().map((workshop) => ({ value: workshop.slug, label: workshop.name })),
  ]);

  readonly workAreaOptions = computed(() => {
    const workshopSlug = this.sessionService.currentFilters().workshopSlug;
    const workAreas =
      workshopSlug === 'all'
        ? this.shopStructure.allWorkAreas()
        : (this.shopStructure.workshops().find((ws) => ws.slug === workshopSlug)?.workAreas ?? []);
    return [
      { value: 'all', label: 'All' },
      ...workAreas.map((workArea) => ({ value: workArea.slug, label: workArea.name })),
    ];
  });

  readonly checkpointOptions = computed(() => {
    const filters = this.sessionService.currentFilters();
    const checkpoints = this.getScopedCheckpoints(filters.workAreaSlug, filters.department);
    return [{ value: 'all', label: 'All' }, ...checkpoints.map((entry) => ({ value: entry.id, label: entry.name }))];
  });

  readonly departmentOptions = computed(() => [
    { value: 'all', label: 'All' },
    { value: 'Fabrication', label: 'Fabrication' },
    { value: 'Shipping', label: 'Shipping' },
    { value: 'Field', label: 'Field' },
  ]);
}
