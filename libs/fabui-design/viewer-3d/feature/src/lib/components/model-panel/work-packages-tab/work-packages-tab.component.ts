import { Component, input, output, signal, computed, inject, effect, ViewChild, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ModusWcButtonComponent,
  ModusWcIconComponent,
  ModusWcAlertComponent,
  ModusWcProgressComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  IFabItem,
  AssemblyFacade,
  AssemblyCreateRequest,
  AssemblyUpdateRequest,
  ViewerIntegrationService,
  ViewerStateMachineService,
  ViewerState,
  WorkPackageCreateRequest,
  WorkPackageUpdateRequest,
  getNextWorkPackageColor,
  getNextAssemblyColor,
} from '@hcworkspace/fabui-design/shared/data-access';
import { Workshop, WorkPackagesService } from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  WorkPackageFormComponent,
  WorkPackageFormData,
  WorkPackageDetailsData,
  WorkPackageAssemblyData,
  WorkPackageLooseData,
} from './components/work-package-form/work-package-form.component';
import { WorkPackageListComponent } from './components/work-package-list/work-package-list.component';
import { AssemblyFormComponent, AssemblyFormData } from '../assemblies-tab/components/assembly-form/assembly-form.component';

/**
 * Work Packages Tab Component
 *
 * Matches the assemblies tab pattern:
 *  - Always shows the WP list at the bottom.
 *  - Create/edit form appears above the list when active.
 *  - "Create" button is replaced by the form while creating/editing.
 *
 * CREATE flow:
 *   User clicks "Create New Work Package" → form appears above list.
 *   Viewer enters selection mode. User fills details, picks assemblies/loose.
 *   Single "Create" button submits everything.
 *
 * EDIT flow:
 *   User clicks edit pencil on a WP card → form appears pre-populated.
 *   Per-section "Save" persists each section independently.
 */
@Component({
  selector: 'fabui-work-packages-tab',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcIconComponent,
    ModusWcAlertComponent,
    ModusWcProgressComponent,
    WorkPackageFormComponent,
    WorkPackageListComponent,
    AssemblyFormComponent,
  ],
  templateUrl: './work-packages-tab.component.html',
  styleUrl: './work-packages-tab.component.scss',
})
export class WorkPackagesTabComponent {
  private assemblyFacade = inject(AssemblyFacade);
  private viewerIntegration = inject(ViewerIntegrationService);
  private viewerStateMachine = inject(ViewerStateMachineService);
  private wpService = inject(WorkPackagesService);

  @ViewChild(WorkPackageFormComponent) private wpForm?: WorkPackageFormComponent;

  // Inputs
  readonly workPackages = input<IFabItem[]>([]);
  readonly allAssemblies = input<IFabItem[]>([]);
  readonly loading = input<boolean>(false);
  readonly error = input<string | null>(null);
  readonly selectedElementIds = input<string[]>([]);
  readonly colorByMode = input<string>('default');
  readonly editWorkPackageId = input<string | undefined>();

  // Outputs
  readonly createRequested = output<void>();
  readonly workPackageClicked = output<IFabItem>();
  readonly focusRequested = output<IFabItem>();
  readonly openInFocusRequested = output<IFabItem>();
  readonly editWorkPackageIdHandled = output<void>();

  // Local state
  readonly showForm = signal(false);
  readonly editingWorkPackage = signal<IFabItem | null>(null);
  readonly selectedWorkPackageId = signal<string | null>(null);
  readonly loosePartToWpMap = signal<Record<string, string>>({});
  private handledEditId: string | undefined;

  // Inline assembly creation/edit state (within WP focus)
  readonly showAssemblyForm = signal(false);
  readonly assemblyCreationWpId = signal<string | null>(null);
  readonly editingAssemblyInWp = signal<IFabItem | null>(null);

  // Workshops loaded for the form dropdown
  readonly availableWorkshops = signal<Workshop[]>([]);

  // Pending form data for post-create assignments
  private pendingFormData: WorkPackageFormData | null = null;
  private destroyRef = inject(DestroyRef);
  private successTimer: ReturnType<typeof setTimeout> | null = null;

  // Success feedback state
  readonly lastCreatedName = signal<string | null>(null);
  readonly lastCreatedWpId = signal<string | null>(null);
  readonly showSuccessToast = signal(false);

  // Computed
  readonly viewerFocusedWpId = computed(() =>
    this.viewerStateMachine.focusedWorkPackageId()
  );

  readonly assemblySubFocusId = computed(() =>
    this.viewerStateMachine.assemblySubFocusId()
  );

  readonly usedWpColors = computed(() =>
    this.workPackages().map((wp) => wp.workPackageColor).filter((c): c is string => !!c)
  );
  readonly nextWpColor = computed(() => getNextWorkPackageColor(this.usedWpColors()));

  readonly usedAssemblyColors = computed(() =>
    this.allAssemblies().map(a => a.assemblyColor).filter((c): c is string => !!c)
  );
  readonly nextAssemblyColor = computed(() => getNextAssemblyColor(this.usedAssemblyColors()));

  constructor() {
    // Create success — apply pending assignments, show feedback, reset form for next WP
    this.assemblyFacade.createWorkPackageSuccess$
      .pipe(takeUntilDestroyed())
      .subscribe(({ workPackage }) => {
        const formData = this.pendingFormData;
        if (formData) {
          this.applyAssignments(workPackage.id, formData);
          this.pendingFormData = null;
        }

        // Hide the newly-created WP's elements so they can't be re-selected
        // (same pattern as assembly creation's addToCreationModeHiddenElements)
        if (formData) {
          const idsToHide = this.collectFormElementIds(formData);
          if (idsToHide.length > 0) {
            this.viewerIntegration.addToCreationModeHiddenElements(idsToHide);
          }
        }

        // Show success feedback
        this.showCreateSuccess(workPackage.name, workPackage.id);

        // Stay in creation mode — clear selection and reset form for next WP
        this.assemblyFacade.clearSelectedElements();
        this.viewerIntegration.clearViewerSelection();
        this.wpForm?.resetForNextCreate(this.nextWpColor());
      });

    this.destroyRef.onDestroy(() => {
      if (this.successTimer) clearTimeout(this.successTimer);
    });

    // Delete success — close form if we were editing the deleted WP
    this.assemblyFacade.deleteWorkPackageSuccess$
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.editingWorkPackage.set(null);
        this.showForm.set(false);
      });

    this.assemblyFacade.loosePartToWorkPackageMap$
      .pipe(takeUntilDestroyed())
      .subscribe((map) => this.loosePartToWpMap.set(map));

    this.wpService.getWorkshops()
      .pipe(takeUntilDestroyed())
      .subscribe(workshops => this.availableWorkshops.set(workshops));

    // Assembly creation success — auto-assign to the focused WP
    this.assemblyFacade.createAssemblySuccess$
      .pipe(takeUntilDestroyed())
      .subscribe(({ result }) => {
        if (!result.success || !result.assembly) return;
        const targetWpId = this.assemblyCreationWpId();
        if (!targetWpId) return;

        // Auto-assign the new assembly to the focused WP
        this.assemblyFacade.assignAssemblyToWorkPackage(result.assembly.id, targetWpId);

        // Hide newly created assembly's elements so they can't be re-selected
        if (result.assembly.itemIds?.length) {
          this.viewerIntegration.addToCreationModeHiddenElements(result.assembly.itemIds);
        }

        // Clear selection and stay in creation mode for next assembly
        this.viewerIntegration.clearViewerSelection();
        this.assemblyFacade.clearSelectedElements();
      });

    // React to external creation-mode exits (e.g. breadcrumb Close button).
    effect(() => {
      const inCreation = this.viewerStateMachine.isCreationMode();
      if (!inCreation && this.showForm()) {
        this.editingWorkPackage.set(null);
        this.selectedWorkPackageId.set(null);
        this.showForm.set(false);
        this.dismissSuccessToast();
      }
      if (!inCreation && this.showAssemblyForm()) {
        this.showAssemblyForm.set(false);
        this.assemblyCreationWpId.set(null);
        this.editingAssemblyInWp.set(null);
      }
    }, { allowSignalWrites: true });

    // Auto-open edit form when editWorkPackageId is provided (from "Create + Add 3D" flow).
    // Guard with handledEditId so we only open once per ID, avoiding re-triggers
    // when workPackages() changes (e.g. after save).
    effect(() => {
      const targetId = this.editWorkPackageId();
      const wps = this.workPackages();
      if (!targetId || wps.length === 0) return;
      if (targetId === this.handledEditId) return;

      const wp = wps.find(w => w.id === targetId);
      if (wp) {
        this.handledEditId = targetId;
        this.onEditWorkPackage(wp);
        this.editWorkPackageIdHandled.emit();
      }
    }, { allowSignalWrites: true });
  }

  // ============================================
  // VIEWER MODE
  // ============================================

  private async enterWpFormMode(): Promise<void> {
    // Ensure we are in a valid base state before entering WP creation.
    // In the "Create + Add 3D" auto-open flow, this can run before the tab
    // view-transition effect has moved us into WorkPackageMode.
    const currentState = this.viewerStateMachine.currentState();
    if (
      currentState === ViewerState.Default ||
      currentState === ViewerState.AssemblyMode ||
      currentState === ViewerState.AssemblyFocus ||
      currentState === ViewerState.AssemblyCreation
    ) {
      this.viewerStateMachine.enterWorkPackageMode();
    }

    const editingWpId = this.editingWorkPackage()?.id || null;

    const excludeIds: string[] = [];
    for (const wp of this.workPackages()) {
      if (wp.id === editingWpId) continue;
      if (!wp.children) continue;
      const looseContainer = wp.children.find((c) => c.fabItemType === 'loose');
      if (looseContainer?.children) {
        for (const lc of looseContainer.children) {
          if (lc.itemIds) excludeIds.push(...lc.itemIds);
        }
      }
    }
    for (const assembly of this.allAssemblies()) {
      if (assembly.workPackageId && assembly.workPackageId !== editingWpId) {
        if (assembly.itemIds) {
          excludeIds.push(...assembly.itemIds);
        }
      }
    }

    // Transition the state machine
    if (this.viewerStateMachine.currentState() !== ViewerState.WorkPackageCreation) {
      this.viewerStateMachine.enterWorkPackageCreation();
    }
    this.viewerStateMachine.setAssignedElementIds(new Set(excludeIds));

    // Update expansion maps in the state machine for assembly-level selection
    this.viewerStateMachine.updateExpansionMaps(this.allAssemblies(), this.workPackages());

    // Apply visual rules for the creation mode
    await this.viewerStateMachine.applyVisualRules(
      this.viewerIntegration,
      this.allAssemblies(),
      this.workPackages()
    );

    const wp = this.editingWorkPackage();
    if (wp?.children) {
      const looseContainer = wp.children.find((c) => c.fabItemType === 'loose');
      if (looseContainer?.children) {
        const ids: string[] = [];
        for (const lc of looseContainer.children) {
          if (lc.itemIds) ids.push(...lc.itemIds);
        }
        if (ids.length > 0) {
          this.assemblyFacade.setSelectedElements(ids);
          await this.viewerIntegration.selectElementsInViewer(ids);
        }
      }
    }
  }

  private async exitFormMode(): Promise<void> {
    this.editingWorkPackage.set(null);
    this.selectedWorkPackageId.set(null);
    this.showForm.set(false);
    this.handledEditId = undefined;
    this.dismissSuccessToast();

    // Transition the state machine back
    this.viewerStateMachine.exitWorkPackageCreation();
    this.viewerStateMachine.setAssignedElementIds(new Set());

    this.assemblyFacade.clearSelectedElements();

    // Re-apply visual rules for the new state (WorkPackageMode or WorkPackageFocus)
    await this.viewerStateMachine.applyVisualRules(
      this.viewerIntegration,
      this.allAssemblies(),
      this.workPackages()
    );
  }

  // ============================================
  // LIST MODE
  // ============================================

  async onShowCreateForm(): Promise<void> {
    this.editingWorkPackage.set(null);
    this.selectedWorkPackageId.set(null);

    // Capture any pre-existing viewer selection so it survives the mode transition.
    // enterWpFormMode calls enterAssemblyCreationMode which may trigger a viewer
    // re-render that fires a spurious empty-selection event, wiping the facade state.
    const preExistingSelection = [...this.selectedElementIds()];

    this.showForm.set(true);
    await this.enterWpFormMode();

    // Restore selection if it was cleared by the mode transition
    if (preExistingSelection.length > 0 && this.selectedElementIds().length === 0) {
      this.assemblyFacade.setSelectedElements(preExistingSelection);
      await this.viewerIntegration.selectElementsInViewer(preExistingSelection);
    }

    this.createRequested.emit();
  }

  async onWorkPackageFocus(wp: IFabItem): Promise<void> {
    this.viewerStateMachine.focusWorkPackage(wp.id, wp.name);
    await this.viewerStateMachine.applyVisualRules(
      this.viewerIntegration,
      this.allAssemblies(),
      this.workPackages()
    );
    this.focusRequested.emit(wp);
  }

  async onExitWorkPackageFocus(): Promise<void> {
    this.viewerStateMachine.exitWorkPackageFocus();
    await this.viewerStateMachine.applyVisualRules(
      this.viewerIntegration,
      this.allAssemblies(),
      this.workPackages()
    );
  }

  async onWorkPackageClick(wp: IFabItem): Promise<void> {
    const currentId = this.selectedWorkPackageId();
    if (currentId === wp.id) {
      this.selectedWorkPackageId.set(null);
      this.viewerIntegration.clearViewerSelection();
      return;
    }

    this.selectedWorkPackageId.set(wp.id);

    const elementIds = this.collectWorkPackageElementIds(wp);
    if (elementIds.length > 0) {
      await this.viewerIntegration.selectAndZoomToElements(elementIds);
    }
    this.workPackageClicked.emit(wp);
  }

  async onAssemblySelectedInWp(assembly: IFabItem): Promise<void> {
    if (assembly.itemIds?.length) {
      await this.viewerIntegration.selectAndZoomToElements(assembly.itemIds);
    }
  }

  async onAssemblyClickedInWp(assembly: IFabItem): Promise<void> {
    if (this.viewerStateMachine.assemblySubFocusId() === assembly.id) {
      this.viewerStateMachine.clearAssemblySubFocus();
    } else {
      this.viewerStateMachine.setAssemblySubFocus(assembly.id, assembly.name);
    }
    await this.viewerStateMachine.applyVisualRules(
      this.viewerIntegration,
      this.allAssemblies(),
      this.workPackages()
    );
  }

  async onAssemblyExitFocusInWp(): Promise<void> {
    this.viewerStateMachine.clearAssemblySubFocus();
    await this.viewerStateMachine.applyVisualRules(
      this.viewerIntegration,
      this.allAssemblies(),
      this.workPackages()
    );
  }

  async onAssemblyDeleteInWp(assembly: IFabItem): Promise<void> {
    this.viewerStateMachine.clearAssemblySubFocus();
    this.assemblyFacade.deleteAssembly(assembly.id);
    await this.viewerStateMachine.applyVisualRules(
      this.viewerIntegration,
      this.allAssemblies(),
      this.workPackages()
    );
  }

  async onAssemblyEditInWp(assembly: IFabItem): Promise<void> {
    this.editingAssemblyInWp.set(assembly);
    this.showAssemblyForm.set(true);

    // Exclude the editing assembly so its elements stay visible
    const otherAssemblies = this.allAssemblies().filter(a => a.id !== assembly.id);
    this.viewerStateMachine.enterAssemblyCreation();
    
    // In assembly creation, we ghost all elements belonging to other assemblies
    const assignedIds = new Set<string>();
    for (const a of otherAssemblies) {
      if (a.itemIds) a.itemIds.forEach(id => assignedIds.add(id));
    }
    this.viewerStateMachine.setAssignedElementIds(assignedIds);
    await this.viewerStateMachine.applyVisualRules(
      this.viewerIntegration,
      this.allAssemblies(),
      this.workPackages()
    );

    // Select the assembly's elements so they appear highlighted
    if (assembly.itemIds?.length) {
      this.assemblyFacade.setSelectedElements(assembly.itemIds);
      await this.viewerIntegration.selectElementsInViewer(assembly.itemIds);
    }
  }

  async onCreateAssemblyInWp(wpId: string): Promise<void> {
    this.assemblyCreationWpId.set(wpId);
    this.showAssemblyForm.set(true);

    this.viewerStateMachine.enterAssemblyCreation();

    const assignedIds = new Set<string>();
    for (const a of this.allAssemblies()) {
      if (a.itemIds) a.itemIds.forEach(id => assignedIds.add(id));
    }
    this.viewerStateMachine.setAssignedElementIds(assignedIds);
    await this.viewerStateMachine.applyVisualRules(
      this.viewerIntegration,
      this.allAssemblies(),
      this.workPackages()
    );
  }

  async onAssemblyFormSubmitted(formData: AssemblyFormData): Promise<void> {
    const elementIds = this.selectedElementIds();
    if (elementIds.length === 0 || !formData.name) return;

    const editing = this.editingAssemblyInWp();

    if (editing) {
      const updateRequest: AssemblyUpdateRequest = {
        assemblyId: editing.id,
        name: formData.name,
        elementIds,
        color: editing.assemblyColor,
      };
      this.assemblyFacade.updateAssembly(updateRequest);

      this.editingAssemblyInWp.set(null);
      this.showAssemblyForm.set(false);

      this.viewerStateMachine.exitAssemblyCreation();
      this.viewerStateMachine.setAssignedElementIds(new Set());

      await this.viewerStateMachine.applyVisualRules(
        this.viewerIntegration,
        this.allAssemblies(),
        this.workPackages()
      );
    } else {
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
  }

  async onCancelAssemblyForm(): Promise<void> {
    this.showAssemblyForm.set(false);
    this.assemblyCreationWpId.set(null);
    this.editingAssemblyInWp.set(null);

    this.viewerStateMachine.exitAssemblyCreation();
    this.viewerStateMachine.setAssignedElementIds(new Set());

    this.assemblyFacade.clearSelectedElements();

    // Re-apply WP focus visual rules now that we're back in WorkPackageFocus
    if (this.viewerStateMachine.currentState() === ViewerState.WorkPackageFocus) {
      await this.viewerStateMachine.applyVisualRules(
        this.viewerIntegration,
        this.allAssemblies(),
        this.workPackages()
      );
    }
  }

  onEditWorkPackage(wp: IFabItem): void {
    this.editingWorkPackage.set(wp);
    this.selectedWorkPackageId.set(null);
    this.assemblyFacade.clearSelectedElements();
    this.showForm.set(true);
    this.enterWpFormMode();
  }

  onDeleteWorkPackage(wp: IFabItem): void { this.assemblyFacade.deleteWorkPackage(wp.id); }

  // ============================================
  // CREATE MODE — single submit
  // ============================================

  onFormCreated(formData: WorkPackageFormData): void {
    const request: WorkPackageCreateRequest = {
      name: formData.name,
      startDate: formData.startDate ? new Date(formData.startDate) : undefined,
      endDate: formData.endDate ? new Date(formData.endDate) : undefined,
      color: formData.color,
      description: formData.description || undefined,
    };
    this.pendingFormData = formData;
    this.assemblyFacade.createWorkPackage(request);
  }

  // ============================================
  // EDIT MODE — per-section saves
  // ============================================

  onDetailsSubmitted(data: WorkPackageDetailsData): void {
    const editing = this.editingWorkPackage();
    if (!editing) return;
    const request: WorkPackageUpdateRequest = {
      workPackageId: editing.id,
      name: data.name,
      startDate: data.startDate ? new Date(data.startDate) : new Date(),
      endDate: data.endDate ? new Date(data.endDate) : new Date(),
      color: data.color,
      description: data.description || undefined,
    };
    this.assemblyFacade.updateWorkPackage(request);
  }

  onAssembliesSubmitted(data: WorkPackageAssemblyData): void {
    const wpId = this.editingWorkPackage()?.id;
    if (!wpId) return;
    const newIds = new Set(data.assemblyIds);
    const currentIds = new Set(
      this.allAssemblies().filter((a) => a.workPackageId === wpId).map((a) => a.id)
    );
    for (const id of newIds) {
      if (!currentIds.has(id)) this.assemblyFacade.assignAssemblyToWorkPackage(id, wpId);
    }
    for (const id of currentIds) {
      if (!newIds.has(id)) this.assemblyFacade.removeAssemblyFromWorkPackage(id);
    }
  }

  onLooseElementsSubmitted(data: WorkPackageLooseData): void {
    const wp = this.editingWorkPackage();
    if (!wp) return;
    const newIds = new Set(data.looseElementIds);
    const currentIds = new Set<string>();
    if (wp.children) {
      const lc = wp.children.find((c) => c.fabItemType === 'loose');
      if (lc?.children) {
        for (const child of lc.children) {
          if (child.itemIds) child.itemIds.forEach((id) => currentIds.add(id));
        }
      }
    }
    const toAdd = [...newIds].filter((id) => !currentIds.has(id));
    if (toAdd.length > 0) this.assemblyFacade.addLoosePartsToWorkPackage(wp.id, toAdd);
    const toRemove = [...currentIds].filter((id) => !newIds.has(id));
    if (toRemove.length > 0) this.assemblyFacade.removeLoosePartsFromWorkPackage(wp.id, toRemove);
  }

  onCancelForm(): void { this.exitFormMode(); }
  onClearSelection(): void { this.assemblyFacade.clearSelectedElements(); }
  onRemoveElement(elementId: string): void { this.assemblyFacade.removeFromSelection([elementId]); }
  onSelectionSync(elementIds: string[]): void { this.assemblyFacade.setSelectedElements(elementIds); }

  // ============================================
  // HELPERS
  // ============================================

  /** Collect all element IDs belonging to a work package (assembly parts + loose elements). */
  private collectWorkPackageElementIds(wp: IFabItem): string[] {
    const ids: string[] = [];

    // Assembly element IDs
    const wpAssemblies = this.allAssemblies().filter((a) => a.workPackageId === wp.id);
    for (const assembly of wpAssemblies) {
      if (assembly.itemIds) {
        ids.push(...assembly.itemIds);
      }
    }

    // Loose element IDs
    if (wp.children) {
      const looseContainer = wp.children.find((c) => c.fabItemType === 'loose');
      if (looseContainer?.children) {
        for (const lc of looseContainer.children) {
          if (lc.itemIds) {
            ids.push(...lc.itemIds);
          }
        }
      }
    }

    return ids;
  }

  private showCreateSuccess(name: string, wpId: string): void {
    if (this.successTimer) clearTimeout(this.successTimer);
    this.lastCreatedName.set(name);
    this.lastCreatedWpId.set(wpId);
    this.showSuccessToast.set(true);
    this.successTimer = setTimeout(() => {
      this.dismissSuccessToast();
    }, 3500);
  }

  private dismissSuccessToast(): void {
    this.showSuccessToast.set(false);
    this.lastCreatedName.set(null);
    this.lastCreatedWpId.set(null);
    if (this.successTimer) {
      clearTimeout(this.successTimer);
      this.successTimer = null;
    }
  }

  /**
   * Collect all viewer element IDs referenced by form data
   * (assembly itemIds + loose element IDs) for transparency hiding.
   */
  private collectFormElementIds(formData: WorkPackageFormData): string[] {
    const ids: string[] = [];

    // Resolve assembly IDs → actual element IDs via the assemblies list
    for (const assemblyId of formData.assemblyIds) {
      const assembly = this.allAssemblies().find(a => a.id === assemblyId);
      if (assembly?.itemIds) {
        ids.push(...assembly.itemIds);
      }
    }

    // Loose element IDs are already viewer-level IDs
    ids.push(...formData.looseElementIds);

    return ids;
  }

  private applyAssignments(wpId: string, formData: WorkPackageFormData): void {
    // Assemblies
    for (const id of formData.assemblyIds) {
      this.assemblyFacade.assignAssemblyToWorkPackage(id, wpId);
    }
    // Loose elements
    if (formData.looseElementIds.length > 0) {
      this.assemblyFacade.addLoosePartsToWorkPackage(wpId, formData.looseElementIds);
    }
  }
}
