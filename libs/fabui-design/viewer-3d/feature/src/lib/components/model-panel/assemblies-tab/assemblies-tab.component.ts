import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
  computed,
  inject,
  OnInit,
  effect,
  DestroyRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { firstValueFrom, merge } from 'rxjs';
import { map, take } from 'rxjs/operators';
import {
  ModusWcButtonComponent,
  ModusWcIconComponent,
  ModusWcAlertComponent,
  ModusWcSwitchComponent,
  ModusWcInputLabelComponent,
  ModusWcLoaderComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  IFabItem,
  AssemblyPreview,
  DomainType,
  AssemblyFacade,
  AssemblyCreateRequest,
  AssemblyUpdateRequest,
  ViewerIntegrationService,
  ViewerStateMachineService,
  getNextAssemblyColor,
  BoundingBoxOverlayService,
  AssemblyViewerOverlayStateService,
} from '@hcworkspace/fabui-design/shared/data-access';
// Child components
import { SelectionSectionComponent } from './components/selection-section/selection-section.component';
import { MaterialsSectionComponent } from './components/materials-section/materials-section.component';
import { AssemblyFormComponent, AssemblyFormData } from './components/assembly-form/assembly-form.component';
import { AssemblyListComponent } from './components/assembly-list/assembly-list.component';
import { ViewerSortDropdownComponent } from '../shared/sort-dropdown/viewer-sort-dropdown.component';
import {
  sortAssembliesForViewer,
  VIEWER_ASSEMBLY_SORT_DIMENSION_OPTIONS,
  type ViewerAssemblySortDimension,
  type ViewerSortDirection,
} from '../shared/viewer-panel-sort';

/**
 * Assemblies Tab Component
 *
 * Inline panel-based assembly creation tool that keeps users in the 3D view.
 * Uses collapsible sections and progressive disclosure for assembly management.
 */
@Component({
  selector: 'fabui-assemblies-tab',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcIconComponent,
    ModusWcAlertComponent,
    ModusWcSwitchComponent,
    ModusWcInputLabelComponent,
    ModusWcLoaderComponent,
    SelectionSectionComponent,
    MaterialsSectionComponent,
    AssemblyFormComponent,
    AssemblyListComponent,
    ViewerSortDropdownComponent,
  ],
  templateUrl: './assemblies-tab.component.html',
  styleUrl: './assemblies-tab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssembliesTabComponent implements OnInit {
  private assemblyFacade = inject(AssemblyFacade);
  private viewerIntegration = inject(ViewerIntegrationService);
  private viewerStateMachine = inject(ViewerStateMachineService);
  private readonly bboxOverlay = inject(BoundingBoxOverlayService);
  protected readonly assemblyOverlayUi = inject(AssemblyViewerOverlayStateService);

  /** Snapshot of viewer selection before entering edit mode (US-10.8). */
  private selectionBeforeEdit: string[] | null = null;

  // Inputs (from parent model-panel component)
  readonly allAssemblies = input<IFabItem[]>([]);
  readonly activeAssembly = input<IFabItem | null>(null);
  readonly selectedElementIds = input<string[]>([]);
  readonly currentPreview = input<AssemblyPreview | null>(null);
  readonly assemblyLoading = input<boolean>(false);
  readonly allWorkPackages = input<IFabItem[]>([]);
  readonly colorByMode = input<string>('default');
  readonly hasLoadedModels = input<boolean>(false);
  /** When false, hide create flows (e.g. non–Corsa–only loads). Viewing/editing existing assemblies stays enabled. */
  readonly allowFabricationCreate = input<boolean>(true);
  /** True once fabrication seed merge has completed for the current model load. */
  readonly fabricationDataInitialized = input<boolean>(false);

  // UI state inputs (for persistence across panel close/reopen)
  readonly showCreateFormInput = input<boolean>(false);
  readonly batchModeEnabledInput = input<boolean>(false);

  // Outputs (for parent model-panel component)
  readonly createRequested = output<AssemblyCreateRequest>();
  readonly cancelRequested = output<void>();
  readonly assemblyClicked = output<IFabItem>();
  readonly editRequested = output<IFabItem>();
  readonly showAllRequested = output<void>();
  readonly deleteRequested = output<IFabItem>();
  readonly openInFocusRequested = output<IFabItem>();

  // UI state outputs (for persistence)
  readonly showCreateFormChanged = output<boolean>();
  readonly batchModeEnabledChanged = output<boolean>();

  // Local state
  readonly showCreateForm = signal(false);
  readonly batchModeEnabled = signal(false);
  /** Tracks the assembly being edited (null = create mode) */
  readonly editingAssembly = signal<IFabItem | null>(null);
  /** Validation/creation error message to display to the user */
  readonly creationError = signal<string | null>(null);
  /** Warning when assembly parts span multiple work packages */
  readonly wpConflictWarning = signal<string | null>(null);

  // Success feedback state
  readonly lastCreatedName = signal<string | null>(null);
  readonly lastCreatedAssemblyId = signal<string | null>(null);
  readonly showSuccessToast = signal(false);
  private destroyRef = inject(DestroyRef);
  private successTimer: ReturnType<typeof setTimeout> | null = null;

  // Track if UI state has been initialized from inputs
  private uiStateInitialized = false;

  /** Current snapshot of loose-part-element → WP mapping */
  private loosePartToWpMap: Record<string, string> = {};

  // Computed
  readonly usedAssemblyColors = computed(() =>
    this.allAssemblies()
      .map((a) => a.assemblyColor)
      .filter((c): c is string => !!c)
  );

  readonly nextAssemblyColor = computed(() => getNextAssemblyColor(this.usedAssemblyColors()));

  readonly viewerAssemblySortDimensionOptions = VIEWER_ASSEMBLY_SORT_DIMENSION_OPTIONS;

  readonly assemblyViewerSortDimension = signal<ViewerAssemblySortDimension>('created');

  readonly assemblyViewerSortDirection = signal<ViewerSortDirection>('desc');

  readonly sortedViewerAssemblies = computed(() =>
    sortAssembliesForViewer(
      this.allAssemblies(),
      this.assemblyViewerSortDimension(),
      this.assemblyViewerSortDirection()
    )
  );

  onAssemblyViewerDimensionChange(value: string): void {
    this.assemblyViewerSortDimension.set(value as ViewerAssemblySortDimension);
  }

  onAssemblyViewerDirectionChange(dir: ViewerSortDirection): void {
    this.assemblyViewerSortDirection.set(dir);
  }

  constructor() {
    // Effect to sync UI state from inputs on initialization
    effect(() => {
      const showForm = this.showCreateFormInput();
      const batchMode = this.batchModeEnabledInput();
      if (!this.uiStateInitialized) {
        this.uiStateInitialized = true;
        this.showCreateForm.set(showForm);
        this.batchModeEnabled.set(batchMode);
      }
    });

    effect(
      () => {
        if (this.allowFabricationCreate()) return;
        if (this.showCreateForm()) {
          void this.onCancelCreate();
        }
      },
      { allowSignalWrites: true },
    );

    // React to external creation-mode exits (e.g. breadcrumb Close button).
    // The state machine may exit creation mode without going through onCancelCreate(),
    // so we watch the signal and clean up the form when that happens.
    effect(
      () => {
        const inCreation = this.viewerStateMachine.isCreationMode();
        if (!inCreation && this.showCreateForm()) {
          this.editingAssembly.set(null);
          this.creationError.set(null);
          this.wpConflictWarning.set(null);
          this.dismissSuccessToast();
          this.setShowCreateForm(false);
        }
      },
      { allowSignalWrites: true }
    );

    // US-18: preview bounding box in 3D overlay
    effect(
      () => {
        const open = this.showCreateForm();
        const dims = this.currentPreview()?.dimensions ?? null;
        if (open && dims) {
          this.bboxOverlay.updatePreviewBoundingBox(dims);
        } else {
          this.bboxOverlay.clear();
        }
      },
      { allowSignalWrites: true }
    );

    // Keep a live snapshot of loose-part → WP mapping
    this.assemblyFacade.loosePartToWorkPackageMap$.pipe(takeUntilDestroyed()).subscribe((map) => {
      this.loosePartToWpMap = map;
    });

    // Subscribe to creation success — stay in creation mode ("Create & Continue")
    this.assemblyFacade.createAssemblySuccess$.pipe(takeUntilDestroyed()).subscribe(({ result }) => {
      // Clear any previous error/warning on success
      this.creationError.set(null);
      this.wpConflictWarning.set(null);

      if (result.success && result.assembly) {
        // Show success feedback
        this.showCreateSuccess(result.assembly.name, result.assembly.id);

        // Ghost the newly created assembly's elements with its color so they can't be re-selected
        if (result.assembly.itemIds?.length) {
          this.viewerIntegration.addToCreationModeHiddenElements(
            result.assembly.itemIds,
            result.assembly.assemblyColor
          );
        }

        // Auto-assign to WP if the assembly's parts were loose elements in a WP
        this.autoAssignToWorkPackage(result.assembly);

        // Clear selection in the 3D viewer and the facade state
        this.viewerIntegration.clearViewerSelection();
        this.assemblyFacade.clearSelectedElements();
      }
    });

    this.destroyRef.onDestroy(() => {
      if (this.successTimer) clearTimeout(this.successTimer);
    });

    // Subscribe to creation failure — show error to user
    this.assemblyFacade.createAssemblyFailure$.pipe(takeUntilDestroyed()).subscribe(({ error }) => {
      this.creationError.set(error);
    });
  }

  /**
   * Set showCreateForm state and emit change for persistence
   */
  private setShowCreateForm(show: boolean): void {
    this.showCreateForm.set(show);
    this.showCreateFormChanged.emit(show);
  }

  /**
   * Set batchModeEnabled state and emit change for persistence
   */
  private setBatchModeEnabled(enabled: boolean): void {
    this.batchModeEnabled.set(enabled);
    this.batchModeEnabledChanged.emit(enabled);
  }

  ngOnInit(): void {
    // Auto-show create form if elements are selected
    if (this.selectedElementIds().length > 0) {
      this.generatePreview();
    }
  }

  // ============================================
  // SELECTION HANDLERS
  // ============================================

  onHighlightSelection(): void {
    const elementIds = this.selectedElementIds();
    if (elementIds.length > 0) {
      this.viewerIntegration.highlightSelection(elementIds);
    }
  }

  onClearSelection(): void {
    this.assemblyFacade.clearSelectedElements();
    this.creationError.set(null);
    this.wpConflictWarning.set(null);
    // Stay in creation mode — user can re-select different parts
  }

  onElementRemoved(elementId: string): void {
    this.assemblyFacade.removeFromSelection([elementId]);
  }

  // ============================================
  // FORM HANDLERS
  // ============================================

  async onShowCreateForm(): Promise<void> {
    if (!this.allowFabricationCreate()) {
      return;
    }
    this.editingAssembly.set(null);
    this.selectionBeforeEdit = null;

    const preExistingSelection = [...this.selectedElementIds()];

    this.setShowCreateForm(true);
    this.generatePreview();

    // Transition the state machine to Assembly Creation
    this.viewerStateMachine.enterAssemblyCreation();

    const assignedIds = new Set<string>();
    for (const a of this.allAssemblies()) {
      if (a.itemIds) a.itemIds.forEach((id) => assignedIds.add(id));
    }
    this.viewerStateMachine.setAssignedElementIds(assignedIds);
    await this.viewerStateMachine.applyVisualRules(
      this.viewerIntegration,
      this.allAssemblies(),
      this.allWorkPackages()
    );

    const unassignedPreSelection = preExistingSelection.filter((id) => !assignedIds.has(id));
    if (unassignedPreSelection.length > 0) {
      this.assemblyFacade.setSelectedElements(unassignedPreSelection);
      await this.viewerIntegration.selectElementsInViewer(unassignedPreSelection);
      this.generatePreview();
    } else if (preExistingSelection.length > 0) {
      this.assemblyFacade.clearSelectedElements();
      this.viewerIntegration.clearViewerSelection();
      this.generatePreview();
    }
  }

  onCancelCreate(): void {
    const restoreSelection = this.selectionBeforeEdit;
    this.selectionBeforeEdit = null;

    this.editingAssembly.set(null);
    this.creationError.set(null);
    this.wpConflictWarning.set(null);
    this.dismissSuccessToast();
    this.setShowCreateForm(false);
    this.cancelRequested.emit();

    // Transition state machine and restore visual state
    this.viewerStateMachine.exitAssemblyCreation();
    this.viewerStateMachine.setAssignedElementIds(new Set());

    void this.viewerStateMachine.applyVisualRules(
      this.viewerIntegration,
      this.allAssemblies(),
      this.allWorkPackages()
    );

    // US-10.8: restore selection from before edit
    if (restoreSelection !== null) {
      if (restoreSelection.length > 0) {
        this.assemblyFacade.setSelectedElements(restoreSelection);
        void this.viewerIntegration.selectElementsInViewer(restoreSelection);
      } else {
        this.assemblyFacade.clearSelectedElements();
        void this.viewerIntegration.clearViewerSelection();
      }
    }
  }

  async onFormSubmitted(formData: AssemblyFormData): Promise<void> {
    const elementIds = this.selectedElementIds();
    if (elementIds.length === 0 || !formData.name) {
      return;
    }

    const editing = this.editingAssembly();

    if (editing) {
      // ---- Edit mode: update the existing assembly ----
      // Always keep the original assembly color — the form has no color picker
      const updateRequest: AssemblyUpdateRequest = {
        assemblyId: editing.id,
        name: formData.name,
        elementIds,
        color: editing.assemblyColor,
      };

      this.assemblyFacade.updateAssembly(updateRequest);

      this.editingAssembly.set(null);
      this.selectionBeforeEdit = null;
      this.setShowCreateForm(false);

      this.viewerStateMachine.exitAssemblyCreation();
      this.viewerStateMachine.setAssignedElementIds(new Set());

      // Wait for the store to include new element IDs before colorizing; otherwise added parts stay ghosted.
      await firstValueFrom(
        merge(
          this.assemblyFacade.updateAssemblySuccess$.pipe(map(() => void 0)),
          this.assemblyFacade.updateAssemblyFailure$.pipe(map(() => void 0))
        ).pipe(take(1))
      );
      const assemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$.pipe(take(1)));
      const workPackages = await firstValueFrom(this.assemblyFacade.allWorkPackages$.pipe(take(1)));
      await this.viewerStateMachine.applyVisualRules(this.viewerIntegration, assemblies, workPackages);
    } else {
      // ---- Create mode: create a new assembly ----
      const request: AssemblyCreateRequest = {
        name: formData.name,
        elementIds,
        modelId: 'current-model', // TODO: Get actual model ID
        domain: formData.domain,
        workPackageId: formData.workPackageId || undefined,
        color: formData.color || this.nextAssemblyColor(),
      };

      this.createRequested.emit(request);
      this.assemblyFacade.createAssembly(request);

      // Stay in creation mode — the success handler will hide new elements
      // and clear selection so user can continue creating more assemblies
    }
  }

  // ============================================
  // ASSEMBLY LIST HANDLERS
  // ============================================

  onAssemblyClick(assembly: IFabItem): void {
    this.assemblyFacade.setActiveAssembly(assembly.id);
    this.viewerIntegration.highlightAssembly(assembly);
    this.assemblyClicked.emit(assembly);
  }

  async onAssemblyEdit(assembly: IFabItem): Promise<void> {
    this.selectionBeforeEdit = [...this.selectedElementIds()];

    this.assemblyFacade.setActiveAssembly(assembly.id);
    this.editingAssembly.set(assembly);

    // Exclude the editing assembly so its elements stay visible
    const otherAssemblies = this.allAssemblies().filter((a) => a.id !== assembly.id);
    this.viewerStateMachine.enterAssemblyCreation();

    const assignedIds = new Set<string>();
    for (const a of otherAssemblies) {
      if (a.itemIds) a.itemIds.forEach((id) => assignedIds.add(id));
    }
    this.viewerStateMachine.setAssignedElementIds(assignedIds);
    await this.viewerStateMachine.applyVisualRules(
      this.viewerIntegration,
      this.allAssemblies(),
      this.allWorkPackages()
    );

    // 3. Set the assembly's elements as the current selection and zoom (US-10.3).
    if (assembly.itemIds?.length) {
      this.assemblyFacade.setSelectedElements(assembly.itemIds);
      await this.viewerIntegration.selectAndZoomToElements(assembly.itemIds);
    }

    // 4. Show the creation form so the user can add/remove elements.
    this.setShowCreateForm(true);
    this.generatePreview();

    this.editRequested.emit(assembly);
  }

  onAssemblyDelete(assembly: IFabItem): void {
    // Confirmation is handled by the list item's modal — we just execute here
    this.viewerIntegration.clearAssemblyColors(assembly);
    this.assemblyFacade.deleteAssembly(assembly.id);
    this.deleteRequested.emit(assembly);
  }

  onShowAllAssemblies(): void {
    this.assemblyFacade.showAllAssemblies();
    this.viewerIntegration.showAllElements();
    this.showAllRequested.emit();
  }

  onColorizeAllAssemblies(): void {
    const assemblies = this.allAssemblies();
    this.viewerIntegration.colorizeAllAssemblies(assemblies);
  }

  onBoundingBoxWireframeToggle(): void {
    this.assemblyOverlayUi.showBoundingBoxWireframe.update((v) => !v);
  }

  // ============================================
  // BATCH MODE HANDLERS
  // ============================================

  onBatchModeToggled(enabled: boolean): void {
    this.setBatchModeEnabled(enabled);
    if (enabled) {
      this.setShowCreateForm(false);
    }
  }

  onBatchGroupsCreated(groups: AssemblyFormData[]): void {
    const elementIds = this.selectedElementIds();

    // Create each assembly in the batch
    // In a real implementation, you'd split elementIds based on group analysis
    for (const group of groups) {
      const request: AssemblyCreateRequest = {
        name: group.name,
        elementIds, // TODO: Split elements based on batch group
        modelId: 'current-model',
        domain: group.domain,
        workPackageId: group.workPackageId || undefined,
        color: group.color,
      };

      this.assemblyFacade.createAssembly(request);
    }

    // Reset batch mode
    this.setBatchModeEnabled(false);
  }

  // ============================================
  // WORK PACKAGE AUTO-ASSIGNMENT
  // ============================================

  /**
   * After an assembly is created, check if its parts were loose elements
   * belonging to a work package. If all parts belong to the same WP,
   * auto-assign the assembly to that WP and remove them as loose parts.
   * If parts span multiple WPs, show a warning.
   */
  private autoAssignToWorkPackage(assembly: IFabItem): void {
    if (!assembly.itemIds?.length) return;

    // Collect which WPs own the assembly's elements (as loose parts)
    const wpIds = new Set<string>();
    const looseElementsByWp = new Map<string, string[]>();

    for (const elementId of assembly.itemIds) {
      const wpId = this.loosePartToWpMap[elementId];
      if (wpId) {
        wpIds.add(wpId);
        const existing = looseElementsByWp.get(wpId) || [];
        existing.push(elementId);
        looseElementsByWp.set(wpId, existing);
      }
    }

    if (wpIds.size === 0) {
      // Parts weren't in any WP — nothing to do
      return;
    }

    if (wpIds.size === 1) {
      // All parts belong to the same WP — auto-assign
      const wpId = [...wpIds][0];
      const looseIds = looseElementsByWp.get(wpId) || [];

      // Assign the assembly to the work package
      this.assemblyFacade.assignAssemblyToWorkPackage(assembly.id, wpId);

      // Remove the individual loose parts since they're now covered by the assembly
      if (looseIds.length > 0) {
        this.assemblyFacade.removeLoosePartsFromWorkPackage(wpId, looseIds);
      }

      this.wpConflictWarning.set(null);
      this.creationError.set(null);
    } else {
      // Parts span multiple WPs — show a warning
      const wpNames = [...wpIds]
        .map((id) => {
          const wp = this.allWorkPackages().find((w) => w.id === id);
          return wp?.name || id;
        })
        .join(', ');

      this.wpConflictWarning.set(
        `Warning: The parts in "${assembly.name}" belong to multiple work packages (${wpNames}). Please assign this assembly to the correct work package manually.`
      );
    }
  }

  // ============================================
  // HELPERS
  // ============================================

  private showCreateSuccess(name: string, assemblyId: string): void {
    if (this.successTimer) clearTimeout(this.successTimer);
    this.lastCreatedName.set(name);
    this.lastCreatedAssemblyId.set(assemblyId);
    this.showSuccessToast.set(true);
    this.successTimer = setTimeout(() => {
      this.dismissSuccessToast();
    }, 3500);
  }

  private dismissSuccessToast(): void {
    this.showSuccessToast.set(false);
    this.lastCreatedName.set(null);
    this.lastCreatedAssemblyId.set(null);
    if (this.successTimer) {
      clearTimeout(this.successTimer);
      this.successTimer = null;
    }
  }

  private generatePreview(): void {
    const elementIds = this.selectedElementIds();
    if (elementIds.length > 0) {
      this.assemblyFacade.generateAssemblyPreview(
        elementIds,
        'current-model', // TODO: Get actual model ID
        DomainType.Pipe // Default domain
      );
    }
  }
}
