import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  AfterViewInit,
  signal,
  computed,
  ViewChild,
  inject,
  effect,
  untracked,
  HostListener,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  Viewer3dComponent,
  BomPanelComponent,
  AssemblyListItemComponent,
  WorkPackageListItemComponent,
  AssemblyFormComponent,
  AssemblyFormData,
  ModeSettingsDropdownComponent,
} from '@hcworkspace/fabui-design/viewer-3d/feature';
import {
  FocusNavigationContextService,
  NavigationOriginService,
  FocusNavigationContext,
  FocusAssemblyInfo,
  FocusType,
  IFabItem,
  ViewerStateMachineService,
  ViewerIntegrationService,
  AssemblyFacade,
  AssemblyCreateRequest,
  getNextAssemblyColor,
  ModeSettingsOverride,
  VIEWER_STATE_CONFIGS,
  BoundingBoxOverlayService,
} from '@hcworkspace/fabui-design/shared/data-access';
import {
  ModusWcButtonComponent,
  ModusWcBadgeComponent,
  ModusWcIconComponent,
  ModusWcLoaderComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { CheckpointService, ShopSessionService, ShopMeasurementPreferencesService, WorkflowService, DEPARTMENT_LABELS } from '@hcworkspace/fabui-design/shop-floor/data-access';
import { ShopStructureService } from '@hcworkspace/fabui-design/work-packages/data-access';
import { firstValueFrom } from 'rxjs';

type SplitAxis = 'x' | 'y' | 'both';

@Component({
  selector: 'fabui-focus',
  standalone: true,
  imports: [
    CommonModule,
    Viewer3dComponent,
    BomPanelComponent,
    AssemblyListItemComponent,
    WorkPackageListItemComponent,
    AssemblyFormComponent,
    ModeSettingsDropdownComponent,
    ModusWcButtonComponent,
    ModusWcBadgeComponent,
    ModusWcIconComponent,
    ModusWcLoaderComponent,
  ],
  templateUrl: './focus.component.html',
  styleUrls: ['./focus.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FocusComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('focusContainer', { static: true }) containerRef!: ElementRef<HTMLElement>;

  private router = inject(Router);
  private focusNavContext = inject(FocusNavigationContextService);
  private navigationOrigin = inject(NavigationOriginService);
  private viewerStateMachine = inject(ViewerStateMachineService);
  private viewerIntegration = inject(ViewerIntegrationService);
  private assemblyFacade = inject(AssemblyFacade);
  private checkpointService = inject(CheckpointService);
  private workflowService = inject(WorkflowService);
  private shopStructure = inject(ShopStructureService);
  private shopSession = inject(ShopSessionService);
  readonly shopMeasurements = inject(ShopMeasurementPreferencesService);
  private bboxOverlay = inject(BoundingBoxOverlayService);
  private toastService = inject(MepToastService);

  readonly horizontalSplit = signal(60);
  readonly verticalSplit = signal(50);
  readonly isResizing = signal(false);

  readonly hasContext = signal(false);
  readonly bomReady = signal(false);

  // --- Focus type & level ---
  readonly focusType = signal<FocusType>('assembly');
  readonly focusLevel = signal<'wp' | 'assembly'>('assembly');

  // --- Store data as signals ---
  readonly storeAssemblies = toSignal(this.assemblyFacade.allAssemblies$, { initialValue: [] as IFabItem[] });
  readonly storeWorkPackages = toSignal(this.assemblyFacade.allWorkPackages$, { initialValue: [] as IFabItem[] });

  // --- Context IDs ---
  readonly focusedAssemblyId = signal<string | null>(null);
  readonly focusedWpId = signal<string | null>(null);

  /** The focused assembly IFabItem from the store (for assembly focus view). */
  readonly focusedAssembly = computed(() => {
    const id = this.focusedAssemblyId();
    if (!id) return null;
    return this.storeAssemblies().find((a) => a.id === id) ?? null;
  });

  /** The focused WP IFabItem from the store (for WP focus view). */
  readonly focusedWorkPackage = computed(() => {
    const id = this.focusedWpId();
    if (!id) return null;
    return this.storeWorkPackages().find((wp) => wp.id === id) ?? null;
  });

  /** Assemblies belonging to the focused WP. */
  readonly wpContainedAssemblies = computed(() => {
    const wpId = this.focusedWpId();
    if (!wpId) return [];
    return this.storeAssemblies().filter((a) => a.workPackageId === wpId);
  });

  readonly wpAssemblyCount = computed(() => this.wpContainedAssemblies().length);
  readonly sortedWpAssemblies = computed(() =>
    [...this.wpContainedAssemblies()].sort((a, b) => a.name.localeCompare(b.name))
  );
  readonly activeAssemblyForShopActions = computed(() => {
    const drilled = this.drilledAssemblyId();
    if (drilled) {
      return this.sortedWpAssemblies().find((assembly) => assembly.id === drilled) ?? null;
    }
    return this.focusedAssembly();
  });
  readonly activeAssemblyIndex = computed(() =>
    this.sortedWpAssemblies().findIndex((assembly) => assembly.id === this.activeAssemblyForShopActions()?.id)
  );

  /** True when user has drilled into a specific assembly (not at WP overview level). */
  readonly isAssemblyLevel = computed(
    () => this.focusType() === 'workPackage' && this.focusLevel() === 'assembly'
  );

  readonly canGoPrev = computed(() => this.isAssemblyLevel() && this.activeAssemblyIndex() > 0);

  readonly canGoNext = computed(() => {
    const idx = this.activeAssemblyIndex();
    return this.isAssemblyLevel() && idx >= 0 && idx < this.sortedWpAssemblies().length - 1;
  });

  readonly shopWorkAreaSlug = computed(() => {
    const filterSlug = this.shopSession.currentFilters().workAreaSlug;
    if (filterSlug !== 'all') return filterSlug;
    return null;
  });

  readonly shopWorkflowSteps = computed(() => {
    const slug = this.shopWorkAreaSlug();
    if (!slug) return [];
    const workArea = this.shopStructure.getWorkAreaBySlug(slug);
    if (!workArea?.workflowId) return [];
    return this.workflowService.getOrderedCheckpointsForWorkflow(workArea.workflowId);
  });

  readonly activeCheckpointId = computed(() => this.shopSession.currentFilters().checkpointId);

  readonly activeCheckpoint = computed(() =>
    this.checkpointService.checkpoints().find((cp) => cp.id === this.activeCheckpointId())
  );

  readonly workflowProgress = computed(() => {
    const assembly = this.activeAssemblyForShopActions();
    const steps = this.shopWorkflowSteps();
    if (!assembly || steps.length === 0) return [];
    return steps.map((step) => {
      const status = this.checkpointService.getAssemblyStatus(assembly.id, step.checkpointId).status;
      return {
        checkpointId: step.checkpointId,
        name: step.checkpoint.name,
        department: step.checkpoint.department,
        status,
        isCurrent: step.checkpointId === this.activeCheckpointId(),
      };
    });
  });

  readonly departmentLabels = DEPARTMENT_LABELS;

  /** Group name for the drilled assembly row breadcrumb (WP › Group › Assembly). */
  readonly drilledAssemblyGroupName = computed(() => {
    const id = this.drilledAssemblyId();
    if (!id) return null;
    const asm = this.storeAssemblies().find((a) => a.id === id);
    const gid = asm?.workPackageGroupId;
    if (!gid) return null;
    const wp = this.focusedWorkPackage();
    const node = wp?.children?.find((c) => c.fabItemType === 'group' && c.id === gid);
    return node?.name ?? null;
  });

  /** Assembly ID derived from 3D viewer selection (element overlap matching). */
  readonly viewerSelectedAssemblyId = computed(() => {
    const elementIds = this.selectedElementIds();
    if (!elementIds.length) return null;

    const selectedSet = new Set(elementIds);
    let bestId: string | null = null;
    let bestOverlap = 0;
    for (const assembly of this.storeAssemblies()) {
      if (!assembly.itemIds?.length) continue;
      let overlap = 0;
      for (const id of assembly.itemIds) {
        if (selectedSet.has(id)) overlap++;
      }
      if (overlap > bestOverlap) {
        bestOverlap = overlap;
        bestId = assembly.id;
      }
    }
    return bestId;
  });

  // --- Drill-down state ---
  readonly drilledAssemblyId = signal<string | null>(null);

  /** Loose Components card is highlighted in the WP Focus side panel. */
  readonly looseComponentsPanelActive = signal(false);

  /** When set, the matching group's loose-components row is highlighted (WP-level uses null). */
  readonly looseActiveGroupId = signal<string | null>(null);

  // --- WP name from context (available before store data loads) ---
  readonly wpName = signal<string>('');
  readonly projectName = signal<string | null>(null);

  // --- BOM filter IDs ---

  /**
   * Loose-part viewer element IDs captured from the navigation context.
   * Used as a fallback until the store's WP children are populated.
   */
  private readonly contextLoosePartIds = signal<string[]>([]);

  /** Assembly element IDs from navigation context (fallback if store sync is late). */
  private readonly contextAssemblyItemIds = signal<string[]>([]);

  /**
   * Full loaded-model snapshot when opening Focus (for BOM schedule); 3D may load fewer models.
   */
  readonly bomScheduleSnapshot = signal<{ modelId: string; modelName: string }[] | undefined>(undefined);

  /**
   * Viewer element IDs passed to the BOM panel for Revit-ID intersection.
   *
   * **Work-package level:** combines ALL element IDs from the WP's assemblies *and* loose parts.
   * We cannot use `filterWorkPackageId` because the store's WP ID (`wp-{timestamp}-{rand}`)
   * does not match the BOM schedule's `workPackageId` (`wp-hwr`, `wp-hws`, etc.).
   *
   * **Assembly level:** returns the drilled/focused assembly's `itemIds`.
   */
  readonly bomFilterElementIds = computed<string[]>(() => {
    const level = this.focusLevel();

    if (level === 'assembly') {
      const drilled = this.drilledAssemblyId();
      if (drilled) {
        const asm = this.storeAssemblies().find((a) => a.id === drilled);
        return asm?.itemIds ?? [];
      }
      const focused = this.focusedAssembly();
      const storeIds = focused?.itemIds ?? [];
      if (storeIds.length > 0) {
        return storeIds;
      }
      return this.contextAssemblyItemIds();
    }

    // WP level: gather every viewer element ID belonging to this work package
    const assemblyIds = this.wpContainedAssemblies().flatMap((a) => a.itemIds ?? []);

    const wp = this.focusedWorkPackage();
    const looseIds =
      wp ? this.collectAllLoosePartIdsUnderWorkPackage(wp) : [];
    const fallbackLoose = looseIds.length === 0 ? this.contextLoosePartIds() : [];

    return [...assemblyIds, ...looseIds, ...fallbackLoose];
  });

  // --- Assembly creation state ---
  readonly showAssemblyForm = signal(false);
  readonly assemblyCreationWpId = signal<string | null>(null);
  readonly selectedElementIds = toSignal(this.assemblyFacade.selectedElementIds$, { initialValue: [] as string[] });
  readonly usedAssemblyColors = computed(() =>
    this.storeAssemblies()
      .map((a) => a.assemblyColor)
      .filter((c): c is string => !!c)
  );
  readonly nextAssemblyColor = computed(() => getNextAssemblyColor(this.usedAssemblyColors()));

  // --- Mode settings ---
  readonly showModeSettings = signal(false);

  readonly currentModeOverride = computed<ModeSettingsOverride>(() => {
    const state = this.viewerStateMachine.currentState();
    return this.viewerStateMachine.getModeOverride(state);
  });

  readonly currentStateDefaults = computed(() => VIEWER_STATE_CONFIGS[this.viewerStateMachine.currentState()]);

  private savedContext: FocusNavigationContext | null = null;

  private readonly MIN_SPLIT = 20;
  private readonly MAX_SPLIT = 80;

  private activeAxis: SplitAxis | null = null;
  private startX = 0;
  private startY = 0;
  private startHorizontal = 0;
  private startVertical = 0;

  private readonly boundMouseMove = this.onMouseMove.bind(this);
  private readonly boundMouseUp = this.onMouseUp.bind(this);
  private readonly boundTouchMove = this.onTouchMove.bind(this);
  private readonly boundTouchEnd = this.onMouseUp.bind(this);

  constructor() {
    this.assemblyFacade.createAssemblySuccess$.pipe(takeUntilDestroyed()).subscribe(({ result }) => {
      if (!result.success || !result.assembly) return;

      const targetWpId = this.assemblyCreationWpId();
      if (targetWpId && result.assembly.id) {
        this.assemblyFacade.assignAssemblyToWorkPackage(result.assembly.id, targetWpId);
      }
    });

    effect(() => {
      const asmId = this.viewerSelectedAssemblyId();
      if (asmId) {
        untracked(() => {
          this.looseComponentsPanelActive.set(false);
          this.looseActiveGroupId.set(null);
        });
      }
    });

    // When navigating from the home page the focus context carries the Corsa
    // dashboard WP ID, which may not match the seed-registry ID loaded into the
    // store.  Once finishFocusFlow() resolves and calls
    // viewerStateMachine.focusWorkPackage(), the state machine holds the correct
    // store ID.  Sync focusedWpId to that resolved ID so all downstream
    // computeds (focusedWorkPackage, wpContainedAssemblies, …) can find the WP.
    effect(() => {
      const resolvedId = this.viewerStateMachine.focusedWorkPackageId();
      if (!resolvedId) return;
      const currentId = this.focusedWpId();
      if (!currentId || currentId === resolvedId) return;
      const isInStore = this.storeWorkPackages().some((wp) => wp.id === currentId);
      if (!isInStore) {
        untracked(() => this.focusedWpId.set(resolvedId));
      }
    });

    effect(() => {
      if (this.focusType() !== 'workPackage') return;
      this.shopMeasurements.showBoundingBox();
      this.shopMeasurements.showGhosting();
      this.activeAssemblyForShopActions();
      this.isAssemblyLevel();
      untracked(() => {
        void this.applyShopMeasurementVisuals();
      });
    });
  }

  ngOnInit(): void {
    const ctx = this.focusNavContext.peek();
    if (ctx) {
      this.savedContext = ctx;
      this.applyContext(ctx);
      if (ctx.focusType === 'workPackage') {
        this.shopMeasurements.restoreForActiveWorker();
        void this.applyShopMeasurementVisuals();
      }
      if (ctx.focusType === 'workPackage' && ctx.models?.length) {
        for (const m of ctx.models) {
          this.assemblyFacade.mergeRegistrySeedForModel(
            m.modelId,
            m.modelName,
            ctx.trimbleConnectProjectId
          );
        }
      }
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.bomReady.set(true), 100);
  }

  navigateBack(): void {
    this.navigationOrigin.navigateBackFromFocus(this.router);
  }

  async openPreviousAssembly(): Promise<void> {
    const index = this.activeAssemblyIndex();
    if (index <= 0) return;
    const previous = this.sortedWpAssemblies()[index - 1];
    if (previous) {
      await this.drillIntoAssembly(previous);
    }
  }

  async openNextAssembly(): Promise<void> {
    const index = this.activeAssemblyIndex();
    const list = this.sortedWpAssemblies();
    if (index < 0 || index >= list.length - 1) return;
    const next = list[index + 1];
    if (next) {
      await this.drillIntoAssembly(next);
    }
  }

  completeActiveAssemblyForCurrentCheckpoint(): void {
    const assembly = this.activeAssemblyForShopActions();
    if (!assembly) return;
    const checkpointId = this.shopSession.currentFilters().checkpointId;
    const workerId = this.shopSession.activeSession()?.workerId;
    const workArea = this.shopWorkAreaSlug()
      ? this.shopStructure.getWorkAreaBySlug(this.shopWorkAreaSlug()!)
      : undefined;
    this.checkpointService.completeCheckpoint(
      assembly.id,
      checkpointId,
      workerId,
      workArea?.id,
      assembly.workPackageId
    );
    const nextId = workArea?.workflowId
      ? this.workflowService.getNextCheckpointId(workArea.workflowId, checkpointId)
      : null;
    if (nextId) {
      this.shopSession.updateFilters({ checkpointId: nextId });
    }
    this.toastService.success(`Assembly "${assembly.name}" marked complete`);
  }

  onShopMeasurementsToggle(): void {
    this.shopMeasurements.toggleMeasurements();
    void this.applyShopMeasurementVisuals();
  }

  onShopBoundingBoxToggle(): void {
    this.shopMeasurements.toggleBoundingBox();
    void this.applyShopMeasurementVisuals();
  }

  onShopGhostingToggle(): void {
    this.shopMeasurements.toggleGhosting();
    void this.applyShopMeasurementVisuals();
  }

  private async applyShopMeasurementVisuals(): Promise<void> {
    if (this.focusType() !== 'workPackage') return;

    const showBbox = this.shopMeasurements.showBoundingBox();
    this.bboxOverlay.setWireframeVisible(showBbox);
    if (showBbox) {
      const assembly = this.activeAssemblyForShopActions();
      this.bboxOverlay.updatePreviewBoundingBox(assembly?.dimensions ?? null);
    } else {
      this.bboxOverlay.clear();
    }

    this.viewerStateMachine.softFocusMode.set(this.shopMeasurements.showGhosting());
    const assemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$);
    const workPackages = await firstValueFrom(this.assemblyFacade.allWorkPackages$);
    await this.viewerStateMachine.applyVisualRules(this.viewerIntegration, assemblies, workPackages);
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (!this.isAssemblyLevel()) return;

    const tag = (event.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (event.key === 'ArrowLeft' || event.key === '[') {
      if (this.canGoPrev()) {
        void this.openPreviousAssembly();
        event.preventDefault();
      }
    } else if (event.key === 'ArrowRight' || event.key === ']') {
      if (this.canGoNext()) {
        void this.openNextAssembly();
        event.preventDefault();
      }
    }
  }

  // --- Drill-down navigation ---

  async drillIntoAssembly(assembly: IFabItem): Promise<void> {
    this.looseComponentsPanelActive.set(false);
    this.looseActiveGroupId.set(null);
    this.drilledAssemblyId.set(assembly.id);
    this.focusLevel.set('assembly');

    const wp = this.focusedWorkPackage();
    let group: { id: string; name: string } | null = null;
    if (assembly.workPackageGroupId && wp?.children) {
      const g = wp.children.find(
        (c) => c.fabItemType === 'group' && c.id === assembly.workPackageGroupId
      );
      if (g) group = { id: g.id, name: g.name };
    }
    this.viewerStateMachine.setAssemblySubFocus(assembly.id, assembly.name, group);
    const assemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$);
    const workPackages = await firstValueFrom(this.assemblyFacade.allWorkPackages$);
    await this.viewerStateMachine.applyVisualRules(this.viewerIntegration, assemblies, workPackages);
  }

  async backToWpLevel(): Promise<void> {
    this.drilledAssemblyId.set(null);
    this.focusLevel.set('wp');
    this.looseActiveGroupId.set(null);

    this.viewerStateMachine.clearAssemblySubFocus();
    const assemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$);
    const workPackages = await firstValueFrom(this.assemblyFacade.allWorkPackages$);
    await this.viewerStateMachine.applyVisualRules(this.viewerIntegration, assemblies, workPackages);
  }

  // --- Event handlers for reused components ---

  onAssemblySelected(assembly: IFabItem): void {
    this.looseComponentsPanelActive.set(false);
    this.looseActiveGroupId.set(null);
    if (assembly.itemIds?.length) {
      this.viewerIntegration.selectAndZoomToElements(assembly.itemIds);
    }
  }

  onLooseComponentsClicked(event: { workPackageId: string; elementIds: string[] }): void {
    this.looseActiveGroupId.set(null);
    this.looseComponentsPanelActive.set(true);
    if (event.elementIds.length > 0) {
      void this.viewerIntegration.selectAndZoomToElements(event.elementIds);
      this.assemblyFacade.setSelectedElements(event.elementIds);
    }
  }

  onGroupLooseComponentsClicked(event: { workPackageId: string; groupId: string; elementIds: string[] }): void {
    this.looseActiveGroupId.set(event.groupId);
    this.looseComponentsPanelActive.set(true);
    if (event.elementIds.length > 0) {
      void this.viewerIntegration.selectAndZoomToElements(event.elementIds);
      this.assemblyFacade.setSelectedElements(event.elementIds);
    }
  }

  onAssemblyDrillDown(assembly: IFabItem): void {
    this.drillIntoAssembly(assembly);
  }

  onAssemblyExitFocus(): void {
    if (this.focusType() === 'workPackage') {
      this.backToWpLevel();
    }
  }

  // --- Assembly creation in WP focus ---

  async onCreateAssemblyInWp(wpId: string): Promise<void> {
    this.assemblyCreationWpId.set(wpId);
    this.showAssemblyForm.set(true);

    const assemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$);
    const workPackages = await firstValueFrom(this.assemblyFacade.allWorkPackages$);

    // Build the set of already-assigned element IDs (elements already in any assembly)
    const assignedIds = new Set<string>();
    for (const a of assemblies) {
      if (a.itemIds) a.itemIds.forEach((id) => assignedIds.add(id));
    }
    this.viewerStateMachine.setAssignedElementIds(assignedIds);

    // Get WP element IDs (the focus boundary — only these are relevant for creation)
    const focusedIds = this.viewerStateMachine.getFocusedElementIds(assemblies, workPackages) ?? [];

    // Reset the previous colorization (which ghosts unassigned elements), re-apply the
    // WP-scope silent filter, then ghost ONLY already-assigned elements so unassigned
    // (loose) elements remain visible and selectable for the new assembly.
    await this.viewerIntegration.showAllElements();
    await this.viewerIntegration.clearAllColors();
    if (focusedIds.length > 0) {
      await this.viewerIntegration.applyFilter(focusedIds);
    }
    const ghostIds = focusedIds.filter((id) => assignedIds.has(id));
    if (ghostIds.length > 0) {
      await this.viewerIntegration.setElementsGhosted(ghostIds);
    }

    if (this.looseComponentsPanelActive()) {
      const loose = this.getLoosePartElementIdsForFocusedWp();
      if (loose.length > 0) {
        this.assemblyFacade.setSelectedElements(loose);
        await this.viewerIntegration.selectElementsInViewer(loose);
      }
    }
  }

  private collectAllLoosePartIdsUnderWorkPackage(wp: IFabItem): string[] {
    const ids: string[] = [];
    const collect = (looseContainer: IFabItem | undefined): void => {
      if (!looseContainer?.children) return;
      for (const lc of looseContainer.children) {
        if (lc.itemIds) ids.push(...lc.itemIds);
      }
    };
    for (const ch of wp.children || []) {
      if (ch.fabItemType === 'loose') collect(ch);
      else if (ch.fabItemType === 'group') collect(ch.children?.find((c) => c.fabItemType === 'loose'));
    }
    return ids;
  }

  private getLoosePartElementIdsForFocusedWp(): string[] {
    const wp = this.focusedWorkPackage();
    const groupId = this.looseActiveGroupId();
    if (!wp?.children) return [];

    if (groupId) {
      const g = wp.children.find((c) => c.fabItemType === 'group' && c.id === groupId);
      const looseContainer = g?.children?.find((c) => c.fabItemType === 'loose');
      if (!looseContainer?.children) return [];
      const ids: string[] = [];
      for (const lc of looseContainer.children) {
        if (lc.itemIds) ids.push(...lc.itemIds);
      }
      return ids;
    }

    const looseContainer = wp.children.find((c) => c.fabItemType === 'loose');
    if (!looseContainer?.children) return [];
    const ids: string[] = [];
    for (const lc of looseContainer.children) {
      if (lc.fabItemType !== 'lc') continue;
      if (lc.workPackageGroupId) continue;
      if (lc.itemIds) ids.push(...lc.itemIds);
    }
    return ids;
  }

  async onAssemblyFormSubmitted(formData: AssemblyFormData): Promise<void> {
    const elementIds = this.selectedElementIds();
    if (elementIds.length === 0 || !formData.name) return;

    const request: AssemblyCreateRequest = {
      name: formData.name,
      elementIds,
      modelId: 'current-model',
      domain: formData.domain,
      workPackageId: this.assemblyCreationWpId() || undefined,
      color: formData.color || this.nextAssemblyColor(),
    };
    this.assemblyFacade.createAssembly(request);
  }

  async onCancelAssemblyForm(): Promise<void> {
    this.showAssemblyForm.set(false);
    this.assemblyCreationWpId.set(null);

    // Clear ghosting and restore normal WP focus visual rules
    this.viewerStateMachine.setAssignedElementIds(new Set());
    const assemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$);
    const workPackages = await firstValueFrom(this.assemblyFacade.allWorkPackages$);
    await this.viewerStateMachine.applyVisualRules(this.viewerIntegration, assemblies, workPackages);
  }

  // --- Mode settings ---

  toggleModeSettings(): void {
    this.showModeSettings.update((v) => !v);
  }

  async onModeSettingsChanged(override: ModeSettingsOverride): Promise<void> {
    const state = this.viewerStateMachine.currentState();
    this.viewerStateMachine.setModeOverride(state, override);

    const assemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$);
    const workPackages = await firstValueFrom(this.assemblyFacade.allWorkPackages$);
    await this.viewerStateMachine.applyVisualRules(this.viewerIntegration, assemblies, workPackages);
  }

  onModeSettingsClosed(): void {
    this.showModeSettings.set(false);
  }

  // --- Context application ---

  private applyContext(ctx: FocusNavigationContext): void {
    this.hasContext.set(true);
    this.focusType.set(ctx.focusType);

    if (ctx.focusType === 'workPackage') {
      this.focusLevel.set('wp');
      this.wpName.set(ctx.workPackageName ?? '');
      this.projectName.set(ctx.projectName ?? null);
      this.focusedWpId.set(ctx.workPackageId ?? null);
      this.contextLoosePartIds.set(ctx.workPackageLoosePartIds ?? []);
      this.contextAssemblyItemIds.set([]);
    } else {
      this.focusLevel.set('assembly');
      this.focusedAssemblyId.set(ctx.assemblyId ?? null);
      this.contextAssemblyItemIds.set(ctx.assemblyItemIds ?? []);
    }

    this.bomScheduleSnapshot.set(ctx.bomScheduleModels);
  }

  // --------------- Splitter Resize Logic ---------------

  onSplitterDown(event: MouseEvent, axis: SplitAxis): void {
    event.preventDefault();
    this.startDrag(event.clientX, event.clientY, axis);
    document.addEventListener('mousemove', this.boundMouseMove);
    document.addEventListener('mouseup', this.boundMouseUp);
  }

  onSplitterTouchDown(event: TouchEvent, axis: SplitAxis): void {
    if (event.touches.length !== 1) return;
    event.preventDefault();
    const touch = event.touches[0];
    this.startDrag(touch.clientX, touch.clientY, axis);
    document.addEventListener('touchmove', this.boundTouchMove, { passive: false });
    document.addEventListener('touchend', this.boundTouchEnd);
    document.addEventListener('touchcancel', this.boundTouchEnd);
  }

  private startDrag(clientX: number, clientY: number, axis: SplitAxis): void {
    this.activeAxis = axis;
    this.startX = clientX;
    this.startY = clientY;
    this.startHorizontal = this.horizontalSplit();
    this.startVertical = this.verticalSplit();
    document.body.style.userSelect = 'none';
    this.isResizing.set(true);

    if (axis === 'x') document.body.style.cursor = 'col-resize';
    else if (axis === 'y') document.body.style.cursor = 'row-resize';
    else document.body.style.cursor = 'nwse-resize';
  }

  private onMouseMove(event: MouseEvent): void {
    this.updateSplit(event.clientX, event.clientY);
  }

  private onTouchMove(event: TouchEvent): void {
    if (event.touches.length !== 1) return;
    event.preventDefault();
    const touch = event.touches[0];
    this.updateSplit(touch.clientX, touch.clientY);
  }

  private updateSplit(clientX: number, clientY: number): void {
    if (!this.activeAxis) return;
    const container = this.containerRef.nativeElement;

    if (this.activeAxis === 'x' || this.activeAxis === 'both') {
      const deltaX = clientX - this.startX;
      const pctDelta = (deltaX / container.clientWidth) * 100;
      const clamped = Math.max(this.MIN_SPLIT, Math.min(this.MAX_SPLIT, this.startHorizontal + pctDelta));
      this.horizontalSplit.set(Math.round(clamped * 10) / 10);
    }

    if (this.activeAxis === 'y' || this.activeAxis === 'both') {
      const detailsColumn = container.querySelector('.details-column') as HTMLElement | null;
      const detailsHeight = detailsColumn?.clientHeight ?? container.clientHeight;
      const deltaY = clientY - this.startY;
      const pctDelta = (deltaY / detailsHeight) * 100;
      const clamped = Math.max(this.MIN_SPLIT, Math.min(this.MAX_SPLIT, this.startVertical + pctDelta));
      this.verticalSplit.set(Math.round(clamped * 10) / 10);
    }
  }

  private onMouseUp(): void {
    this.activeAxis = null;
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    this.isResizing.set(false);
    document.removeEventListener('mousemove', this.boundMouseMove);
    document.removeEventListener('mouseup', this.boundMouseUp);
    document.removeEventListener('touchmove', this.boundTouchMove);
    document.removeEventListener('touchend', this.boundTouchEnd);
    document.removeEventListener('touchcancel', this.boundTouchEnd);
  }

  ngOnDestroy(): void {
    this.onMouseUp();

    // Reset the viewer state machine so the 3D viewer page can
    // re-initialize cleanly from the focus context.
    this.viewerStateMachine.reset();
    this.viewerStateMachine.setAssignedElementIds(new Set());
  }
}
