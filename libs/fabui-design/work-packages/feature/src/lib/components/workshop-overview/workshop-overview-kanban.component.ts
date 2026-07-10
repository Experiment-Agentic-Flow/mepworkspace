import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import {
  AssemblyFacade,
  finalizeModelWpSeedForPanel,
  findRuntimeModelKeyForWorkPackageId,
  findSeedForWorkPackageId,
  IFabItem,
  MODEL_WP_SEED,
  ModelWpSeed,
  resolveModelWpSeed,
  WpFocusContextService,
  WpFocusParentProjectRef,
} from '@hcworkspace/fabui-design/shared/data-access';
import {
  Checkpoint,
  CheckpointService,
  getWorkPackageUnitCheckpoint,
  StatusRollupService,
  WorkflowService,
} from '@hcworkspace/fabui-design/shop-floor/data-access';
import {
  canOpenWorkPackageFocusView,
  Material,
  Project,
  ShopStructureService,
  STATUS_CONFIG,
  WorkArea,
  WorkPackage,
  WorkPackageStatus,
  WorkPackagesService,
  getWorkPackageAssemblyProgressSummary,
  getDisplayMaterialsForWorkArea,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { FeatureVisibilityService, formatDateCompact } from '@hcworkspace/fabui-design/shared/util';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { WorkPackageMaterialOverflowComponent } from '../work-packages/shared/work-package-material-overflow.component';
import { KanbanPanelComponent } from '../work-packages/shared/kanban-panel/kanban-panel.component';

export type WpKanbanLane = 'queued' | 'in-progress' | 'hold';
export type LaneViewMode = 'queued' | 'in-progress';

export type DueUrgency = 'overdue' | 'urgent' | 'normal' | null;

export interface AssemblyProgress {
  completed: number;
  total: number;
  percent: number;
}

export interface WpKanbanCard {
  workPackage: WorkPackage;
  projectName: string;
  projectColor: string;
  assemblyCount: number;
  bottleneck: boolean;
  dueLabel: string | null;
  dueUrgency: DueUrgency;
  lane: WpKanbanLane;
}

export interface StageColumnData {
  checkpoint: Checkpoint;
  queued: WpKanbanCard[];
  inProgress: WpKanbanCard[];
  hold: WpKanbanCard[];
}

const DEFAULT_PROJECT_COLOR = '#6a6e79';

@Component({
  selector: 'fabui-workshop-overview-kanban',
  standalone: true,
  imports: [CommonModule, NgTemplateOutlet, ModusWcIconComponent, WorkPackageMaterialOverflowComponent, KanbanPanelComponent],
  templateUrl: './workshop-overview-kanban.component.html',
  styleUrl: './workshop-overview-kanban.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkshopOverviewKanbanComponent {
  private readonly wpService = inject(WorkPackagesService);
  private readonly shopStructure = inject(ShopStructureService);
  private readonly checkpointService = inject(CheckpointService);
  private readonly workflowService = inject(WorkflowService);
  private readonly rollup = inject(StatusRollupService);
  private readonly assemblyFacade = inject(AssemblyFacade);
  private readonly wpFocusContext = inject(WpFocusContextService);
  private readonly router = inject(Router);
  private readonly toast = inject(MepToastService);
  private readonly featureVisibility = inject(FeatureVisibilityService);

  private readonly kanbanPanelRef = viewChild(KanbanPanelComponent);

  private readonly allAssemblies = toSignal(this.assemblyFacade.allAssemblies$, { initialValue: [] });
  private readonly modelItems = toSignal(this.assemblyFacade.modelItems$, { initialValue: [] as IFabItem[] });
  private readonly fabricationInitialized = toSignal(this.assemblyFacade.fabricationDataInitialized$, {
    initialValue: false,
  });

  readonly workshopSlug = input<string>('all');
  readonly workAreaSlug = input<string | null>(null);
  readonly searchTerm = input<string>('');
  readonly showBottlenecks = input(false);
  readonly laneViewMode = input<LaneViewMode>('in-progress');

  readonly workAreaSelected = output<string | null>();
  readonly workPackageCountChange = output<number>();

  readonly expandedHold = signal<Record<string, boolean>>({});
  readonly manuallyCollapsedStages = signal(new Set<string>());

  readonly workAreas = computed<WorkArea[]>(() => {
    const slug = this.workshopSlug();
    if (slug === 'all') {
      return this.shopStructure.allWorkAreas();
    }
    return this.shopStructure.workshops().find((ws) => ws.slug === slug)?.workAreas ?? [];
  });

  readonly activeWorkAreaSlug = computed(() => this.workAreaSlug());

  readonly isAllWorkAreasView = computed(() => this.activeWorkAreaSlug() === null);

  readonly activeWorkArea = computed(() => {
    const slug = this.activeWorkAreaSlug();
    return slug ? this.shopStructure.getWorkAreaBySlug(slug) : undefined;
  });

  readonly stageData = computed<StageColumnData[]>(() => {
    const checkpoints = this.resolveBoardCheckpoints();
    if (checkpoints.length === 0) {
      return [];
    }

    const workPackages = this.getScopedWorkPackages(this.activeWorkAreaSlug());
    let stages = checkpoints.map((checkpoint) => {
      const queued: WpKanbanCard[] = [];
      const inProgress: WpKanbanCard[] = [];
      const hold: WpKanbanCard[] = [];

      for (const wp of workPackages) {
        const workArea = this.resolveWorkAreaForWp(wp);
        if (!workArea) {
          continue;
        }

        const counts = this.countAssembliesAtCheckpoint(wp, checkpoint.id, workArea);
        const cardBase = this.buildCardBase(wp, workArea);

        if (counts.queued > 0) {
          queued.push({ ...cardBase, assemblyCount: counts.queued, lane: 'queued' });
        }
        if (counts.inProgress > 0) {
          inProgress.push({ ...cardBase, assemblyCount: counts.inProgress, lane: 'in-progress' });
        }
        if (counts.hold > 0) {
          hold.push({ ...cardBase, assemblyCount: counts.hold, lane: 'hold' });
        }
      }

      return { checkpoint, queued, inProgress, hold };
    });

    return this.placeUnboardedWorkPackages(stages, workPackages);
  });

  readonly filteredWorkPackageCount = computed(() =>
    this.getScopedWorkPackages(this.activeWorkAreaSlug()).length
  );

  constructor() {
    effect(() => {
      this.workPackageCountChange.emit(this.filteredWorkPackageCount());
    });

    effect(() => {
      this.workshopSlug();
      this.workAreaSlug();
      this.manuallyCollapsedStages.set(new Set());
    });

    effect(() => {
      this.stageData();
      this.manuallyCollapsedStages();
      this.laneViewMode();
      queueMicrotask(() => this.kanbanPanelRef()?.refreshScrollButtons());
    });
  }

  selectAllWorkAreas(): void {
    this.selectWorkArea(null);
  }

  selectWorkArea(slug: string | null): void {
    this.workAreaSelected.emit(slug);
    this.expandedHold.set({});
    this.manuallyCollapsedStages.set(new Set());
  }

  isAllWorkAreasSelected(): boolean {
    return this.activeWorkAreaSlug() === null;
  }

  isWorkAreaActive(slug: string): boolean {
    return this.activeWorkAreaSlug() === slug;
  }

  toggleHold(checkpointId: string): void {
    this.expandedHold.update((state) => ({
      ...state,
      [checkpointId]: !state[checkpointId],
    }));
  }

  isHoldExpanded(checkpointId: string): boolean {
    return !!this.expandedHold()[checkpointId];
  }

  laneViewLabel(): string {
    return this.laneViewMode() === 'queued' ? 'Queued' : 'In progress';
  }

  stageTotalCount(stage: StageColumnData): number {
    const hold = stage.hold.length;
    if (this.laneViewMode() === 'queued') {
      return stage.queued.length + hold;
    }
    return stage.inProgress.length + hold;
  }

  isStageEmpty(stage: StageColumnData): boolean {
    return this.stageTotalCount(stage) === 0;
  }

  isStageCollapsed(stage: StageColumnData): boolean {
    return this.isStageEmpty(stage) || this.manuallyCollapsedStages().has(stage.checkpoint.id);
  }

  toggleStageCollapse(stage: StageColumnData): void {
    if (this.isStageEmpty(stage)) {
      return;
    }

    const checkpointId = stage.checkpoint.id;
    const next = new Set(this.manuallyCollapsedStages());
    if (next.has(checkpointId)) {
      next.delete(checkpointId);
    } else {
      next.add(checkpointId);
    }
    this.manuallyCollapsedStages.set(next);
    setTimeout(() => this.kanbanPanelRef()?.refreshScrollButtons(), 0);
  }

  onCollapsedStripClick(stage: StageColumnData): void {
    if (!this.isStageEmpty(stage)) {
      this.toggleStageCollapse(stage);
    }
  }

  wpSecondaryLabel(wp: WorkPackage): string | null {
    const name = wp.name?.trim();
    if (!name || name === wp.packageId) return null;
    return name;
  }

  getStatusConfig(wp: WorkPackage) {
    return STATUS_CONFIG[wp.status as WorkPackageStatus] ?? STATUS_CONFIG['Draft'];
  }

  displayMaterialsFor(wp: WorkPackage): Material[] {
    return getDisplayMaterialsForWorkArea(wp.materials ?? [], this.workAreaSlug(), 2).display;
  }

  materialsOverflowFor(wp: WorkPackage): number {
    return getDisplayMaterialsForWorkArea(wp.materials ?? [], this.workAreaSlug(), 2).overflow;
  }

  overflowMaterialsFor(wp: WorkPackage): Material[] {
    return getDisplayMaterialsForWorkArea(wp.materials ?? [], this.workAreaSlug(), 2).overflowMaterials;
  }

  assemblyProgressFor(wp: WorkPackage): AssemblyProgress {
    const workArea = this.resolveWorkAreaForWp(wp);
    const assemblies = this.resolveAssemblyItemsForWp(wp);

    if (assemblies.length > 0 && workArea) {
      const checkpoints = this.resolveCheckpoints(workArea);
      let completed = 0;
      for (const assembly of assemblies) {
        if (this.isAssemblyFullyComplete(assembly.id, checkpoints)) {
          completed += 1;
        }
      }
      const total = assemblies.length;
      return {
        completed,
        total,
        percent: total > 0 ? Math.round((completed / total) * 100) : 0,
      };
    }

    if (assemblies.length > 0) {
      const total = assemblies.length;
      let completed = 0;
      for (const assembly of assemblies) {
        const currentCheckpoint = workArea
          ? this.checkpointService.getCurrentCheckpointForAssembly(assembly.id, workArea.id)
          : null;
        if (
          currentCheckpoint &&
          this.checkpointService.getAssemblyStatus(assembly.id, currentCheckpoint).status === 'Complete'
        ) {
          completed += 1;
        }
      }
      return {
        completed,
        total,
        percent: total > 0 ? Math.round((completed / total) * 100) : 0,
      };
    }

    if (wp.seedAssemblyProgress) {
      const { completed, total } = wp.seedAssemblyProgress;
      return {
        completed,
        total,
        percent: total > 0 ? Math.round((completed / total) * 100) : 0,
      };
    }

    const unitCheckpoint = getWorkPackageUnitCheckpoint(wp.id);
    const summary = getWorkPackageAssemblyProgressSummary(wp);

    if (unitCheckpoint?.status === 'Complete' && summary.completed < summary.total) {
      return { completed: summary.total, total: summary.total, percent: 100 };
    }

    return summary;
  }

  canOpenFocus(wp: WorkPackage): boolean {
    if (!this.featureVisibility.isVisible('focus')()) {
      return false;
    }
    return canOpenWorkPackageFocusView(
      wp,
      findRuntimeModelKeyForWorkPackageId(wp.id),
      !!this.findSeedForCorsaWorkPackage(wp, this.wpService.getProjectById(wp.projectId))
    );
  }

  openInFocus(wp: WorkPackage, event: Event): void {
    event.stopPropagation();
    if (!this.canOpenFocus(wp)) {
      return;
    }
    this.wpFocusContext.navigateWorkPackageToFocusPage(
      wp,
      this.resolveFocusParent(wp),
      this.router,
      this.toast,
      { commands: ['/workshop-overview'] }
    );
  }

  private isAssemblyFullyComplete(assemblyId: string, checkpoints: Checkpoint[]): boolean {
    if (checkpoints.length === 0) {
      return false;
    }
    return checkpoints.every(
      (checkpoint) =>
        this.checkpointService.getAssemblyStatus(assemblyId, checkpoint.id).status === 'Complete'
    );
  }

  private resolveBoardCheckpoints(): Checkpoint[] {
    const slug = this.activeWorkAreaSlug();
    if (slug) {
      const workArea = this.shopStructure.getWorkAreaBySlug(slug);
      return workArea ? this.resolveCheckpoints(workArea) : [];
    }

    const byId = new Map<string, Checkpoint>();
    for (const area of this.workAreas()) {
      for (const checkpoint of this.resolveCheckpoints(area)) {
        if (!byId.has(checkpoint.id)) {
          byId.set(checkpoint.id, checkpoint);
        }
      }
    }

    return [...byId.values()].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  private resolveWorkAreaForWp(wp: WorkPackage): WorkArea | undefined {
    const selectedSlug = this.activeWorkAreaSlug();
    if (selectedSlug) {
      return (wp.workAreaSlugs ?? []).includes(selectedSlug)
        ? this.shopStructure.getWorkAreaBySlug(selectedSlug)
        : undefined;
    }

    const areaSlugs = new Set(this.workAreas().map((area) => area.slug));
    const match = (wp.workAreaSlugs ?? []).find((slug) => areaSlugs.has(slug));
    return match ? this.shopStructure.getWorkAreaBySlug(match) : undefined;
  }

  private buildCardBase(wp: WorkPackage, workArea: WorkArea): Omit<WpKanbanCard, 'assemblyCount' | 'lane'> {
    const project = this.wpService.getProjectById(wp.projectId);
    const dueInfo = this.computeDueInfo(wp);
    return {
      workPackage: wp,
      projectName: project?.name ?? wp.projectId,
      projectColor: project?.color ?? DEFAULT_PROJECT_COLOR,
      bottleneck: this.rollup.isBottleneck(wp),
      dueLabel: dueInfo.label,
      dueUrgency: dueInfo.urgency,
    };
  }

  private placeUnboardedWorkPackages(
    stages: StageColumnData[],
    workPackages: WorkPackage[]
  ): StageColumnData[] {
    const placedIds = new Set<string>();
    for (const stage of stages) {
      for (const card of [...stage.queued, ...stage.inProgress, ...stage.hold]) {
        placedIds.add(card.workPackage.id);
      }
    }

    const next = stages.map((stage) => ({
      checkpoint: stage.checkpoint,
      queued: [...stage.queued],
      inProgress: [...stage.inProgress],
      hold: [...stage.hold],
    }));

    for (const wp of workPackages) {
      if (placedIds.has(wp.id)) {
        continue;
      }

      const workArea = this.resolveWorkAreaForWp(wp);
      if (!workArea) {
        continue;
      }

      const placement = this.resolveFallbackPlacement(wp, workArea);
      if (!placement) {
        continue;
      }

      const stage = next.find((column) => column.checkpoint.id === placement.checkpointId);
      if (!stage) {
        continue;
      }

      const card: WpKanbanCard = {
        ...this.buildCardBase(wp, workArea),
        assemblyCount: placement.assemblyCount,
        lane: placement.lane,
      };

      if (placement.lane === 'queued') {
        stage.queued.push(card);
      } else if (placement.lane === 'in-progress') {
        stage.inProgress.push(card);
      } else {
        stage.hold.push(card);
      }

      placedIds.add(wp.id);
    }

    return next;
  }

  private resolveFallbackPlacement(
    wp: WorkPackage,
    workArea: WorkArea
  ): { checkpointId: string; lane: WpKanbanLane; assemblyCount: number } | null {
    const checkpoints = this.resolveCheckpoints(workArea);
    const unitCheckpoint = getWorkPackageUnitCheckpoint(wp.id);

    if (unitCheckpoint) {
      const lane = this.mapCheckpointStatusToLane(unitCheckpoint.status);
      return {
        checkpointId: unitCheckpoint.checkpointId,
        lane,
        assemblyCount: Math.max(wp.assemblyCount, 1),
      };
    }

    const shopStatus = this.rollup.getWorkPackageShopStatus(wp);
    const lane: WpKanbanLane =
      shopStatus === 'in-progress' ? 'in-progress' : shopStatus === 'on-hold' ? 'hold' : 'queued';
    const firstCheckpoint = checkpoints[0];
    if (!firstCheckpoint) {
      return null;
    }

    return {
      checkpointId: firstCheckpoint.id,
      lane,
      assemblyCount: Math.max(wp.assemblyCount, 1),
    };
  }

  private mapCheckpointStatusToLane(
    status: 'Queued' | 'InProgress' | 'Complete' | 'Hold'
  ): WpKanbanLane {
    if (status === 'InProgress') {
      return 'in-progress';
    }
    if (status === 'Hold') {
      return 'hold';
    }
    return 'queued';
  }

  private resolveCheckpoints(workArea: WorkArea): Checkpoint[] {
    if (workArea.workflowId) {
      const ordered = this.workflowService.getOrderedCheckpointsForWorkflow(workArea.workflowId);
      if (ordered.length > 0) {
        return ordered.map((entry) => entry.checkpoint);
      }
    }

    const workflow = this.workflowService.getWorkflowForWorkArea(workArea.id);
    if (workflow) {
      return this.workflowService
        .getOrderedCheckpointsForWorkflow(workflow.id)
        .map((entry) => entry.checkpoint);
    }

    return this.checkpointService.getCheckpointListForWorkArea(workArea.slug);
  }

  private getScopedWorkPackages(workAreaSlug: string | null): WorkPackage[] {
    const workshopSlug = this.workshopSlug();
    const term = this.searchTerm().trim().toLowerCase();
    const areaSlugs = new Set(this.workAreas().map((area) => area.slug));

    return this.wpService
      .workPackagesForList()
      .filter((wp) => wp.status === 'Released to Shop' || wp.status === 'In Progress')
      .filter((wp) =>
        workAreaSlug
          ? (wp.workAreaSlugs ?? []).includes(workAreaSlug)
          : (wp.workAreaSlugs ?? []).some((slug) => areaSlugs.has(slug))
      )
      .filter((wp) =>
        workshopSlug === 'all' ? true : wp.workshopAssignments.some((a) => a.workshopSlug === workshopSlug)
      )
      .filter((wp) =>
        term.length === 0
          ? true
          : wp.name.toLowerCase().includes(term) || wp.packageId.toLowerCase().includes(term)
      );
  }

  private countAssembliesAtCheckpoint(
    workPackage: WorkPackage,
    checkpointId: string,
    workArea: WorkArea
  ): { queued: number; inProgress: number; hold: number } {
    const assemblies = this.allAssemblies().filter((assembly) => assembly.workPackageId === workPackage.id);
    let queued = 0;
    let inProgress = 0;
    let hold = 0;

    if (assemblies.length > 0) {
      for (const assembly of assemblies) {
        const currentCheckpoint = this.checkpointService.getCurrentCheckpointForAssembly(
          assembly.id,
          workArea.id
        );
        if (currentCheckpoint !== checkpointId) {
          continue;
        }

        const status = this.checkpointService.getAssemblyStatus(assembly.id, checkpointId).status;
        if (status === 'Queued') {
          queued += 1;
        } else if (status === 'InProgress') {
          inProgress += 1;
        } else if (status === 'Hold') {
          hold += 1;
        }
      }
      return { queued, inProgress, hold };
    }

    const unitCheckpoint = getWorkPackageUnitCheckpoint(workPackage.id);
    if (!unitCheckpoint || unitCheckpoint.checkpointId !== checkpointId) {
      return { queued: 0, inProgress: 0, hold: 0 };
    }

    if (unitCheckpoint.status === 'Queued') {
      queued = 1;
    } else if (unitCheckpoint.status === 'InProgress') {
      inProgress = 1;
    } else if (unitCheckpoint.status === 'Hold') {
      hold = 1;
    }

    return { queued, inProgress, hold };
  }

  private resolveAssemblyItemsForWp(wp: WorkPackage): IFabItem[] {
    const project = this.wpService.getProjectById(wp.projectId);
    const panelModelId = this.resolvePanelModelId(wp, project);
    const fromStore = this.filterStoreAssembliesForWp(wp, panelModelId);

    if (this.fabricationInitialized()) {
      return this.sortAssemblies(fromStore);
    }

    if (fromStore.length > 0) {
      return this.sortAssemblies(fromStore);
    }

    return this.sortAssemblies(this.hydratedSeedAssembliesForWp(wp, project, panelModelId));
  }

  private filterStoreAssembliesForWp(wp: WorkPackage, panelModelId?: string): IFabItem[] {
    return this.allAssemblies().filter((assembly) => {
      if (assembly.workPackageId !== wp.id) {
        return false;
      }
      if (!panelModelId || !assembly.modelInfo?.modelId) {
        return true;
      }
      return assembly.modelInfo.modelId === panelModelId;
    });
  }

  private sortAssemblies(assemblies: IFabItem[]): IFabItem[] {
    return [...assemblies].sort((a, b) => a.name.localeCompare(b.name));
  }

  private hydratedSeedAssembliesForWp(
    wp: WorkPackage,
    project: Project | undefined,
    panelModelId?: string
  ): IFabItem[] {
    const seed = this.findSeedForCorsaWorkPackage(wp, project);
    if (!seed) {
      return [];
    }

    const panelId = panelModelId ?? seed.trimbleFileId ?? seed.modelId;
    const resolved =
      resolveModelWpSeed(panelId, seed.modelFileName, project?.trimbleConnectProjectId) ?? seed;
    const hydrated = finalizeModelWpSeedForPanel(resolved, panelId);
    return hydrated.assemblies.filter((assembly) => assembly.workPackageId === wp.id);
  }

  private findSeedForCorsaWorkPackage(wp: WorkPackage, project?: Project): ModelWpSeed | undefined {
    const byProject = MODEL_WP_SEED.find(
      (seed) => seed.projectId === wp.projectId && seed.workPackages.some((row) => row.id === wp.id)
    );
    if (byProject) {
      return byProject;
    }
    return findSeedForWorkPackageId(wp.id, project?.trimbleConnectProjectId);
  }

  private resolvePanelModelId(wp: WorkPackage, project?: Project): string | undefined {
    const runtime = findRuntimeModelKeyForWorkPackageId(wp.id);
    if (runtime) {
      return runtime;
    }

    const tcId = project?.trimbleConnectProjectId;
    for (const model of this.modelItems()) {
      const modelId = model.modelInfo?.modelId ?? model.id;
      const seed = resolveModelWpSeed(modelId, model.name, tcId);
      if (seed?.projectId === wp.projectId) {
        return modelId;
      }
      if (seed?.workPackages.some((row) => row.id === wp.id)) {
        return modelId;
      }
    }

    const seed = this.findSeedForCorsaWorkPackage(wp, project);
    return seed?.trimbleFileId ?? seed?.modelId;
  }

  private resolveFocusParent(wp: WorkPackage): WpFocusParentProjectRef | undefined {
    const proj = this.wpService.getProjectById(wp.projectId);
    if (!proj) return undefined;
    return {
      id: proj.id,
      name: proj.name,
      trimbleConnectProjectName: proj.trimbleConnectProjectName,
      trimbleConnect: proj.trimbleConnectProjectId
        ? { projectId: proj.trimbleConnectProjectId, projectName: proj.trimbleConnectProjectName }
        : undefined,
    };
  }

  private computeDueInfo(wp: WorkPackage): {
    label: string | null;
    urgency: DueUrgency;
  } {
    const raw = wp.dueDate ?? wp.needByDate;
    if (!raw) {
      return { label: null, urgency: null };
    }

    const due = raw instanceof Date ? raw : new Date(raw);
    if (Number.isNaN(due.getTime())) {
      return { label: null, urgency: null };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDay = new Date(due);
    dueDay.setHours(0, 0, 0, 0);
    const diffDays = Math.round((dueDay.getTime() - today.getTime()) / 86_400_000);

    if (diffDays < 0) {
      return {
        label: `${Math.abs(diffDays)}d overdue`,
        urgency: 'overdue',
      };
    }
    if (diffDays === 0) {
      return { label: 'Due today', urgency: 'urgent' };
    }
    if (diffDays === 1) {
      return { label: 'Due tomorrow', urgency: 'urgent' };
    }
    if (diffDays <= 7) {
      return { label: formatDateCompact(raw), urgency: 'urgent' };
    }
    return { label: formatDateCompact(raw), urgency: 'normal' };
  }
}
