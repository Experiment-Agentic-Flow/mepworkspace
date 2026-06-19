import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ShopStructureService, WorkPackage, WorkPackagesService } from '@hcworkspace/fabui-design/work-packages/data-access';
import { AssemblyFacade } from '@hcworkspace/fabui-design/shared/data-access';
import { CheckpointService } from './checkpoint.service';
import { ShopSessionService } from './shop-session.service';
import { ShopKanbanColumn, ShopKanbanTile } from '../models/shop-kanban.model';
import { Department } from '../models/checkpoint.model';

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
    const tiles = this.getFilteredTiles(filters.workshopSlug, filters.workAreaSlug, filters.checkpointId, filters.searchTerm);
    return [
      { id: 'Queue', label: 'Queue', tiles: tiles.filter((tile) => tile.queuedAssemblies > 0) },
      { id: 'InProgress', label: 'In Progress', tiles: tiles.filter((tile) => tile.inProgressAssemblies > 0) },
      { id: 'Done', label: 'Done', tiles: this.filterDoneByWindow(tiles.filter((tile) => tile.doneAssemblies > 0), filters.doneWindow) },
    ];
  });

  private getFilteredTiles(
    workshopSlug: string,
    workAreaSlug: string,
    checkpointId: string,
    searchTerm: string
  ): ShopKanbanTile[] {
    const normalizedTerm = searchTerm.trim().toLowerCase();
    return this.workPackagesService
      .workPackages()
      .filter((workPackage) => workPackage.isReleasedToShop)
      .filter((workPackage) => (workshopSlug === 'all' ? true : workPackage.workshopAssignments.some((a) => a.workshopSlug === workshopSlug)))
      .filter((workPackage) => (workAreaSlug === 'all' ? true : workPackage.workAreaSlugs.includes(workAreaSlug)))
      .filter((workPackage) =>
        normalizedTerm.length === 0
          ? true
          : workPackage.name.toLowerCase().includes(normalizedTerm) || workPackage.packageId.toLowerCase().includes(normalizedTerm)
      )
      .map((workPackage) => this.buildTile(workPackage, checkpointId))
      .filter((tile) => tile.queuedAssemblies + tile.inProgressAssemblies + tile.doneAssemblies + tile.holdAssemblies > 0);
  }

  private buildTile(workPackage: WorkPackage, checkpointId: string): ShopKanbanTile {
    const assemblies = this.allAssemblies().filter((assembly) => assembly.workPackageId === workPackage.id);
    let queuedAssemblies = 0;
    let inProgressAssemblies = 0;
    let doneAssemblies = 0;
    let holdAssemblies = 0;
    let lastCompletedAt: string | undefined;

    if (assemblies.length > 0) {
      // Viewer-linked assemblies: count checkpoint status per assembly
      for (const assembly of assemblies) {
        const status = this.checkpointService.getAssemblyStatus(assembly.id, checkpointId);
        if (status.status === 'Queued') queuedAssemblies += 1;
        if (status.status === 'InProgress') inProgressAssemblies += 1;
        if (status.status === 'Complete') doneAssemblies += 1;
        if (status.status === 'Hold') holdAssemblies += 1;
        if (status.completedAt && (!lastCompletedAt || status.completedAt > lastCompletedAt)) {
          lastCompletedAt = status.completedAt;
        }
      }
    } else {
      // No viewer assemblies — treat the WP itself as a single work unit.
      // Map WP status to kanban column so released packages are always visible.
      const s = workPackage.status;
      if (s === 'Complete') {
        doneAssemblies = 1;
        lastCompletedAt = workPackage.releasedAt?.toISOString();
      } else if (s === 'In Progress' || s === 'At Risk') {
        inProgressAssemblies = 1;
      } else if (s === 'Hold') {
        holdAssemblies = 1;
      } else {
        // Draft, Ready, or any other status → Queue
        queuedAssemblies = 1;
      }
    }

    const departments: Department[] = this.checkpointService
      .checkpoints()
      .filter((checkpoint) =>
        assemblies.some((assembly) => this.checkpointService.getAssemblyStatus(assembly.id, checkpoint.id).status !== 'Queued')
      )
      .map((checkpoint) => checkpoint.department);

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
}
