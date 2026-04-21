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
} from '@hcworkspace/fabui-design/shared/data-access';
import {
  ModusWcButtonComponent,
  ModusWcBadgeComponent,
  ModusWcIconComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { firstValueFrom } from 'rxjs';

type SplitAxis = 'x' | 'y' | 'both';

const MOCK_ASSEMBLY_IDS = ['asm-001', 'asm-002', 'asm-003', 'asm-004', 'asm-005', 'asm-006'];

const MOCK_WP_IDS = ['wp-001', 'wp-002', 'wp-003', 'wp-004', 'wp-005', 'wp-006'];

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
  ],
  templateUrl: './focus.component.html',
  styleUrls: ['./focus.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FocusComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('focusContainer', { static: true }) containerRef!: ElementRef<HTMLElement>;

  private router = inject(Router);
  private focusNavContext = inject(FocusNavigationContextService);
  private viewerStateMachine = inject(ViewerStateMachineService);
  private viewerIntegration = inject(ViewerIntegrationService);
  private assemblyFacade = inject(AssemblyFacade);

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

  // --- WP name from context (available before store data loads) ---
  readonly wpName = signal<string>('');

  // --- BOM filter IDs (mapped to mock data) ---
  readonly bomFilterAssemblyId = signal<string | null>(null);
  readonly bomFilterWorkPackageId = signal<string | null>(null);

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
  }

  ngOnInit(): void {
    const ctx = this.focusNavContext.peek();
    if (ctx) {
      this.savedContext = ctx;
      this.applyContext(ctx);
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.bomReady.set(true), 100);
  }

  navigateBack(): void {
    // Restore the focus context so the 3D viewer page reloads the model
    // and re-enters WP/assembly focus with any assemblies created here.
    if (this.savedContext) {
      this.focusNavContext.setContext(this.savedContext);
      this.router.navigate(['/viewer-3d'], { queryParams: { focusContext: 'true' } });
    } else {
      this.router.navigate(['/viewer-3d']);
    }
  }

  // --- Drill-down navigation ---

  async drillIntoAssembly(assembly: IFabItem): Promise<void> {
    this.drilledAssemblyId.set(assembly.id);
    this.focusLevel.set('assembly');

    const mockIdx = Math.abs(this.hashString(assembly.id)) % MOCK_ASSEMBLY_IDS.length;
    this.bomFilterAssemblyId.set(MOCK_ASSEMBLY_IDS[mockIdx]);
    this.bomFilterWorkPackageId.set(null);

    this.viewerStateMachine.setAssemblySubFocus(assembly.id, assembly.name);
    const assemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$);
    const workPackages = await firstValueFrom(this.assemblyFacade.allWorkPackages$);
    await this.viewerStateMachine.applyVisualRules(this.viewerIntegration, assemblies, workPackages);
  }

  async backToWpLevel(): Promise<void> {
    this.drilledAssemblyId.set(null);
    this.focusLevel.set('wp');

    this.bomFilterAssemblyId.set(null);
    if (this.savedContext?.workPackageId) {
      const mockIdx = Math.abs(this.hashString(this.savedContext.workPackageId)) % MOCK_WP_IDS.length;
      this.bomFilterWorkPackageId.set(MOCK_WP_IDS[mockIdx]);
    }

    this.viewerStateMachine.clearAssemblySubFocus();
    const assemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$);
    const workPackages = await firstValueFrom(this.assemblyFacade.allWorkPackages$);
    await this.viewerStateMachine.applyVisualRules(this.viewerIntegration, assemblies, workPackages);
  }

  // --- Event handlers for reused components ---

  onAssemblySelected(assembly: IFabItem): void {
    if (assembly.itemIds?.length) {
      this.viewerIntegration.selectAndZoomToElements(assembly.itemIds);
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
      this.focusedWpId.set(ctx.workPackageId ?? null);

      if (ctx.workPackageId) {
        const mockIdx = Math.abs(this.hashString(ctx.workPackageId)) % MOCK_WP_IDS.length;
        this.bomFilterWorkPackageId.set(MOCK_WP_IDS[mockIdx]);
      }
    } else {
      this.focusLevel.set('assembly');
      this.focusedAssemblyId.set(ctx.assemblyId ?? null);

      if (ctx.assemblyId) {
        const mockIdx = Math.abs(this.hashString(ctx.assemblyId)) % MOCK_ASSEMBLY_IDS.length;
        this.bomFilterAssemblyId.set(MOCK_ASSEMBLY_IDS[mockIdx]);
      }
    }
  }

  private hashString(s: string): number {
    let hash = 0;
    for (let i = 0; i < s.length; i++) {
      hash = (hash << 5) - hash + s.charCodeAt(i);
      hash |= 0;
    }
    return hash;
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
