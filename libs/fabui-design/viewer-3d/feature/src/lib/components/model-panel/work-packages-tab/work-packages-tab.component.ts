import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  signal,
  computed,
  inject,
  effect,
  untracked,
  ViewChild,
  DestroyRef,
  isDevMode,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { firstValueFrom, merge, forkJoin } from 'rxjs';
import { map, take } from 'rxjs/operators';
import {
  ModusWcButtonComponent,
  ModusWcIconComponent,
  ModusWcAlertComponent,
  ModusWcLoaderComponent,
  ModusWcModalComponent,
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
  appendRuntimeFabricationForModel,
  exportSeedSnapshot,
  exportStoreSnapshotForModel,
  corsaProjectIdForTrimble,
  findRuntimeModelKeyForWorkPackageId,
} from '@hcworkspace/fabui-design/shared/data-access';
import {
  Workshop,
  WorkPackagesService,
  WorkPackage,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ViewerModelLoadingService } from '../../../services/viewer-model-loading.service';
import { WorkPackageFormComponent } from './components/work-package-form/work-package-form.component';
import {
  WorkPackageFormData,
  WorkPackageDetailsData,
  WorkPackageAssemblyData,
  WorkPackageLooseData,
} from './components/work-package-form/work-package-form.models';
import { WorkPackageListComponent } from './components/work-package-list/work-package-list.component';
import { UnassignedWorkPackageListComponent } from './components/unassigned-wp-list/unassigned-wp-list.component';
import { WorkPackageGroupFormComponent } from './components/work-package-group-form/work-package-group-form.component';
import { WorkPackageGroupFormData } from './components/work-package-group-form/work-package-group-form.models';
import { AssemblyFormData } from '../assemblies-tab/components/assembly-form/assembly-form.component';
import { ViewerSortDropdownComponent } from '../shared/sort-dropdown/viewer-sort-dropdown.component';
import {
  sortWorkPackagesForViewer,
  VIEWER_WP_SORT_DIMENSION_OPTIONS,
  type ViewerSortDirection,
  type ViewerWpSortDimension,
} from '../shared/viewer-panel-sort';
import { collectWorkPackageElementIds, countFabricationScopeElements, filterUnassignedWorkPackages, mapWorkPackageToFabItem } from './work-package-utils';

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
    ModusWcLoaderComponent,
    WorkPackageFormComponent,
    WorkPackageListComponent,
    UnassignedWorkPackageListComponent,
    WorkPackageGroupFormComponent,
    ViewerSortDropdownComponent,
    ModusWcModalComponent,
  ],
  templateUrl: './work-packages-tab.component.html',
  styleUrl: './work-packages-tab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesTabComponent {
  private assemblyFacade = inject(AssemblyFacade);
  private viewerIntegration = inject(ViewerIntegrationService);
  private viewerStateMachine = inject(ViewerStateMachineService);
  private wpService = inject(WorkPackagesService);
  private projectsFacade = inject(ProjectsFacade);
  private viewerModelLoading = inject(ViewerModelLoadingService);
  private elRef = inject(ElementRef);

  @ViewChild(WorkPackageFormComponent) private wpForm?: WorkPackageFormComponent;

  // Inputs
  readonly workPackages = input<IFabItem[]>([]);
  readonly allAssemblies = input<IFabItem[]>([]);
  readonly loading = input<boolean>(false);
  readonly error = input<string | null>(null);
  readonly selectedElementIds = input<string[]>([]);
  readonly colorByMode = input<string>('default');
  readonly editWorkPackageId = input<string | undefined>();
  readonly hasLoadedModels = input<boolean>(false);
  /** When false, hide create flows (requires a visible Corsa model). */
  readonly allowFabricationCreate = input<boolean>(true);
  /** True once fabrication seed merge has completed for the current model load. */
  readonly fabricationDataInitialized = input<boolean>(false);

  // Outputs
  readonly createRequested = output<void>();
  readonly workPackageClicked = output<IFabItem>();
  readonly openInFocusRequested = output<IFabItem>();
  readonly looseComponentsClicked = output<{ workPackageId: string; elementIds: string[] }>();
  readonly editWorkPackageIdHandled = output<void>();

  // Local state
  readonly showForm = signal(false);
  readonly editingWorkPackage = signal<IFabItem | null>(null);
  readonly selectedWorkPackageId = signal<string | null>(null);
  /** Inline-expanded WP in the 3D viewer panel (assemblies / loose / create visible). */
  readonly expandedWpId = signal<string | null>(null);
  /** Highlights Loose Components row vs assembly rows from viewer selection. */
  readonly looseComponentsPanelActive = signal(false);
  /** When loose components are focused, highlights a group's loose row (WP-level uses null). */
  readonly looseActiveGroupId = signal<string | null>(null);
  readonly loosePartToWpMap = signal<Record<string, string>>({});
  /** When set, edit save with model scope requires assign-to-model confirmation. */
  readonly editingUnassignedWorkPackageId = signal<string | null>(null);

  /** Corsa project id for the active Trimble Connect project in the viewer. */
  readonly currentCorsaProjectId = signal<string | undefined>(undefined);

  readonly assignConfirmModalId = 'assign-wp-to-model-modal';
  private handledEditId: string | undefined;

  // Inline assembly creation/edit state (within WP focus)
  readonly showAssemblyForm = signal(false);
  readonly assemblyCreationWpId = signal<string | null>(null);
  readonly editingAssemblyInWp = signal<IFabItem | null>(null);

  /** Inline work package group creation (under expanded WP). */
  readonly showGroupForm = signal(false);

  // Workshops loaded for the form dropdown
  readonly availableWorkshops = signal<Workshop[]>([]);

  // Pending form data for post-create assignments
  private pendingFormData: WorkPackageFormData | null = null;
  private destroyRef = inject(DestroyRef);
  private successTimer: ReturnType<typeof setTimeout> | null = null;
  private savedTimer: ReturnType<typeof setTimeout> | null = null;

  // Success feedback state
  readonly lastCreatedName = signal<string | null>(null);
  readonly lastCreatedWpId = signal<string | null>(null);
  readonly showSuccessToast = signal(false);

  // Save feedback state (edit mode)
  readonly lastSavedName = signal<string | null>(null);
  readonly lastSavedWpId = signal<string | null>(null);
  readonly showSavedToast = signal(false);

  /** Dev-only: copy seed feedback */
  readonly showCopySeedToast = signal(false);
  readonly copySeedToastMessage = signal<string | null>(null);
  private copySeedToastTimer: ReturnType<typeof setTimeout> | null = null;

  /** Expose Angular dev mode for template (seed export button). */
  readonly devMode = isDevMode;

  // Computed

  /** Work packages with status enriched from WorkPackagesService (the source of truth for status). */
  readonly statusEnrichedWorkPackages = computed(() => {
    const wps = this.workPackages();
    const wpRecords = this.wpService.workPackages();
    const statusMap = new Map(wpRecords.map((w) => [w.id, w.status]));
    return wps.map((wp) => {
      const status = statusMap.get(wp.id);
      if (status && wp.fabDataWorkPackage?.status !== status) {
        return { ...wp, fabDataWorkPackage: { ...wp.fabDataWorkPackage, status } };
      }
      return wp;
    });
  });

  /** Viewer panel sort: dimension + ascending/descending (see viewer-sort-dropdown). */
  readonly viewerWpSortDimensionOptions = VIEWER_WP_SORT_DIMENSION_OPTIONS;

  readonly wpViewerSortDimension = signal<ViewerWpSortDimension>('created');

  readonly wpViewerSortDirection = signal<ViewerSortDirection>('desc');

  /** Work packages ordered for the side-panel list + inline assembly form pickers. */
  readonly sortedViewerWorkPackages = computed(() =>
    sortWorkPackagesForViewer(
      this.statusEnrichedWorkPackages(),
      this.wpViewerSortDimension(),
      this.wpViewerSortDirection()
    )
  );

  /** Placeholder WPs from the list page that are not linked to any model yet. */
  readonly unassignedWorkPackages = computed(() =>
    filterUnassignedWorkPackages(
      this.wpService.workPackages(),
      this.currentCorsaProjectId(),
      new Set(this.workPackages().map((wp) => wp.id))
    )
  );

  readonly assignConfirmWorkPackageName = computed(() => {
    const wpId = this.editingUnassignedWorkPackageId();
    if (!wpId) return '';
    return (
      this.editingWorkPackage()?.name ||
      this.wpService.workPackages().find((wp) => wp.id === wpId)?.name ||
      'Work package'
    );
  });

  readonly assignConfirmModelName = computed(() => this.resolveCurrentModelName());

  onWpViewerDimensionChange(value: string): void {
    this.wpViewerSortDimension.set(value as ViewerWpSortDimension);
  }

  onWpViewerDirectionChange(dir: ViewerSortDirection): void {
    this.wpViewerSortDirection.set(dir);
  }

  readonly usedWpColors = computed(() =>
    this.workPackages()
      .map((wp) => wp.workPackageColor)
      .filter((c): c is string => !!c)
  );
  readonly nextWpColor = computed(() => getNextWorkPackageColor(this.usedWpColors()));

  readonly usedAssemblyColors = computed(() =>
    this.allAssemblies()
      .map((a) => a.assemblyColor)
      .filter((c): c is string => !!c)
  );
  readonly nextAssemblyColor = computed(() => getNextAssemblyColor(this.usedAssemblyColors()));

  /** Ungrouped loose element IDs for the expanded WP (group create form). */
  readonly ungroupedLooseIdsForGroupForm = computed(() => {
    const id = this.expandedWpId();
    if (!id || !this.showGroupForm()) return [];
    return this.getLoosePartElementIdsForWpId(id);
  });

  /** Best assembly id under the expanded WP matching current viewer selection (for row highlight). */
  readonly viewerAssemblySubFocusId = computed(() => {
    const expandedId = this.expandedWpId();
    if (!expandedId) return null;
    const elementIds = this.selectedElementIds();
    if (!elementIds.length) return null;
    const selectedSet = new Set(elementIds);
    let bestId: string | null = null;
    let bestOverlap = 0;
    for (const assembly of this.allAssemblies()) {
      if (assembly.workPackageId !== expandedId) continue;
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

  constructor() {
    this.projectsFacade.selectedProjectId$
      .pipe(takeUntilDestroyed())
      .subscribe((tcProjectId) => {
        this.currentCorsaProjectId.set(
          tcProjectId ? corsaProjectIdForTrimble(tcProjectId) : undefined
        );
      });

    // Create success — apply pending assignments, then exit form to return to overview
    this.assemblyFacade.createWorkPackageSuccess$.pipe(takeUntilDestroyed()).subscribe(({ workPackage }) => {
      // Capture synchronously — pendingFormData is nulled below before the async callback runs.
      const formData = this.pendingFormData;

      void firstValueFrom(this.projectsFacade.selectedProjectId$.pipe(take(1))).then((tcId) => {
        if (tcId) {
          const panelId = this.viewerIntegration.getCurrentModelId();
          if (panelId) {
            this.wpService.syncViewerCreatedFabWorkPackage(workPackage, tcId, panelId);
            // Sync form-level fields (tags, workshop) that are not stored on the IFabItem
            // so they appear in the Work Packages table immediately.
            if (formData) {
              this.wpService.updateWorkPackage(workPackage.id, {
                tags: formData.tags,
                workshopSlug: formData.workshopSlug,
                vdcDueDate: formData.vdcDueDate || undefined,
                fabricationStartDate: formData.fabricationStartDate || undefined,
              }).subscribe();
            }
          }
        }
      });

      if (formData) {
        this.applyAssignments(workPackage.id, formData);
        this.pendingFormData = null;
      }

      // Assign / loose-part effects run after this handler; defer so the store (and
      // colorize-by-WP data) is updated before we re-apply visuals.
      setTimeout(() => {
        void (async () => {
          await this.exitFormMode({ preserveSuccessToast: true });
          this.showCreateSuccess(workPackage.name, workPackage.id);
        })();
      }, 0);
    });

    this.destroyRef.onDestroy(() => {
      if (this.successTimer) clearTimeout(this.successTimer);
      if (this.savedTimer) clearTimeout(this.savedTimer);
      if (this.copySeedToastTimer) clearTimeout(this.copySeedToastTimer);
    });

    // Edit-mode save success — acknowledge the user's Save click with a toast
    // and a brief card highlight. onSaveAll() always dispatches updateWorkPackage,
    // so this success action is a reliable "saved" signal while the form is open.
    this.assemblyFacade.updateWorkPackageSuccess$.pipe(takeUntilDestroyed()).subscribe(({ workPackage }) => {
      const editing = this.editingWorkPackage();
      if (!this.showForm() || !editing) return;
      const latest = this.workPackages().find((w) => w.id === editing.id);
      const name = workPackage?.name ?? latest?.name ?? editing.name;
      this.showSaveSuccess(name, editing.id);
    });

    // Delete success — close form and refresh viewer colors (remove deleted WP from colorization)
    this.assemblyFacade.deleteWorkPackageSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.editingWorkPackage.set(null);
      this.showForm.set(false);

      setTimeout(() => {
        void this.refreshViewerVisualsFromStore();
      }, 0);
    });

    this.assemblyFacade.loosePartToWorkPackageMap$
      .pipe(takeUntilDestroyed())
      .subscribe((map) => this.loosePartToWpMap.set(map));

    this.wpService
      .getWorkshops()
      .pipe(takeUntilDestroyed())
      .subscribe((workshops) => this.availableWorkshops.set(workshops));

    // Assembly assigned to WP — mirror in runtime registry for seed export (panel model key).
    this.assemblyFacade.assignAssemblyToWorkPackageSuccess$.pipe(takeUntilDestroyed()).subscribe(({ assemblyId, workPackageId }) => {
      const panelId = this.viewerIntegration.getCurrentModelId();
      if (!panelId) return;
      void firstValueFrom(
        forkJoin({
          wps: this.assemblyFacade.allWorkPackages$.pipe(take(1)),
          assemblies: this.assemblyFacade.allAssemblies$.pipe(take(1)),
        })
      ).then(({ wps, assemblies }) => {
        const wp = wps.find((w) => w.id === workPackageId);
        const assembly = assemblies.find((a) => a.id === assemblyId);
        if (!wp || !assembly) return;
        appendRuntimeFabricationForModel(panelId, wp, [assembly]);
      });
    });

    // Assembly creation success — auto-assign to the focused WP
    this.assemblyFacade.createAssemblySuccess$.pipe(takeUntilDestroyed()).subscribe(({ result }) => {
      if (!result.success || !result.assembly) return;
      const targetWpId = this.assemblyCreationWpId();
      if (!targetWpId) return;

      // Auto-assign the new assembly to the focused WP
      this.assemblyFacade.assignAssemblyToWorkPackage(result.assembly.id, targetWpId);

      // Ghost newly created assembly's elements with its color so they can't be re-selected
      if (result.assembly.itemIds?.length) {
        this.viewerIntegration.addToCreationModeHiddenElements(
          result.assembly.itemIds,
          result.assembly.assemblyColor
        );
      }

      // Clear selection and stay in creation mode for next assembly
      this.viewerIntegration.clearViewerSelection();
      this.assemblyFacade.clearSelectedElements();

      // Defer until store lists include the new assembly (assigned element set / WP pool updates).
      setTimeout(() => void this.reapplyInlineAssemblyCreationVisualsAfterCreate(), 0);
    });

    effect(
      () => {
        if (this.allowFabricationCreate()) return;
        untracked(() => {
        if (this.showAssemblyForm()) {
          void this.onCancelAssemblyForm();
        }
        if (this.showGroupForm()) {
          void this.onCancelGroupForm();
        }
        if (this.showForm()) {
          void this.exitFormMode();
        }
        });
      },
      { allowSignalWrites: true },
    );

    // React to external creation-mode exits (e.g. breadcrumb Close button).
    effect(
      () => {
        const inCreation = this.viewerStateMachine.isCreationMode();
        if (!inCreation && this.showForm()) {
          this.editingWorkPackage.set(null);
          this.selectedWorkPackageId.set(null);
          this.showForm.set(false);
          this.dismissSuccessToast();
          this.dismissSavedToast();
        }
        if (!inCreation && this.showAssemblyForm()) {
          this.showAssemblyForm.set(false);
          this.assemblyCreationWpId.set(null);
          this.editingAssemblyInWp.set(null);
        }
        if (!inCreation && this.showGroupForm()) {
          this.showGroupForm.set(false);
        }
      },
      { allowSignalWrites: true }
    );

    // Viewer selection → breadcrumb (WP › optional Group › Assembly) while a WP row is expanded.
    effect(
      () => {
        const asmId = this.viewerAssemblySubFocusId();
        const expandedId = this.expandedWpId();
        const inWpFocus = this.viewerStateMachine.currentState() === ViewerState.WorkPackageFocus;

        if (!inWpFocus || expandedId === null) {
          return;
        }

        if (asmId) {
          untracked(() => {
            this.looseComponentsPanelActive.set(false);
            this.looseActiveGroupId.set(null);
            const assembly = this.allAssemblies().find((a) => a.id === asmId);
            if (!assembly || assembly.workPackageId !== expandedId) {
              this.viewerStateMachine.clearAssemblySubFocus();
              return;
            }
            const wp = this.workPackages().find((w) => w.id === expandedId);
            let group: { id: string; name: string } | null = null;
            if (assembly.workPackageGroupId && wp?.children) {
              const g = wp.children.find(
                (c) => c.fabItemType === 'group' && c.id === assembly.workPackageGroupId
              );
              if (g) group = { id: g.id, name: g.name };
            }
            this.viewerStateMachine.setAssemblySubFocus(assembly.id, assembly.name, group);
          });
          return;
        }

        untracked(() => {
          if (!this.looseComponentsPanelActive()) {
            this.viewerStateMachine.clearAssemblySubFocus();
          }
        });
      },
      { allowSignalWrites: true }
    );

    // Sync selectedWorkPackageId when 3D viewer selection maps to an assembly in a WP.
    // Skip when a form is open (creation/edit mode should not be disrupted).
    // Skip when a WP is inline-expanded so panel selection does not fight viewer-driven WP sync.
    effect(
      () => {
        const elementIds = this.selectedElementIds();
        if (this.showForm() || this.showAssemblyForm()) return;
        if (this.expandedWpId()) return;
        if (elementIds.length === 0) {
          this.selectedWorkPackageId.set(null);
          return;
        }

        const selectedSet = new Set(elementIds);
        let bestAssembly: IFabItem | null = null;
        let bestOverlap = 0;
        for (const assembly of this.allAssemblies()) {
          if (!assembly.itemIds?.length) continue;
          let overlap = 0;
          for (const id of assembly.itemIds) {
            if (selectedSet.has(id)) overlap++;
          }
          if (overlap > bestOverlap) {
            bestOverlap = overlap;
            bestAssembly = assembly;
          }
        }

        this.selectedWorkPackageId.set(bestAssembly?.workPackageId ?? null);
      },
      { allowSignalWrites: true }
    );

    // Auto-open edit form when editWorkPackageId is provided (from "Create + Add 3D" flow).
    // Guard with handledEditId so we only open once per ID, avoiding re-triggers
    // when workPackages() changes (e.g. after save).
    effect(
      () => {
        const targetId = this.editWorkPackageId();
        const wps = this.workPackages();
        if (!targetId || wps.length === 0) return;
        if (targetId === this.handledEditId) return;

        const wp = wps.find((w) => w.id === targetId);
        if (wp) {
          this.handledEditId = targetId;
          this.onEditWorkPackage(wp);
          this.editWorkPackageIdHandled.emit();
        }
      },
      { allowSignalWrites: true }
    );
  }

  // ============================================
  // VIEWER MODE
  // ============================================

  private async enterWpFormMode(): Promise<void> {
    await this.collapseInlineWpExpansionIfNeeded();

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
    await this.viewerStateMachine.applyVisualRules(this.viewerIntegration, this.allAssemblies(), this.workPackages());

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

  private async exitFormMode(options?: { preserveSuccessToast?: boolean }): Promise<void> {
    if (!options?.preserveSuccessToast) {
      this.dismissSuccessToast();
    }
    this.dismissSavedToast();
    this.editingUnassignedWorkPackageId.set(null);
    this.closeAssignConfirmModal();
    this.editingWorkPackage.set(null);
    this.selectedWorkPackageId.set(null);
    this.showForm.set(false);
    this.handledEditId = undefined;

    // Transition the state machine back
    this.viewerStateMachine.exitWorkPackageCreation();
    this.viewerStateMachine.setAssignedElementIds(new Set());

    this.assemblyFacade.clearSelectedElements();
    this.viewerIntegration.clearViewerSelection();

    await this.refreshViewerVisualsFromStore();
  }

  /** Re-run state-machine visuals from current store (colorize / decolorize / ghost per mode). */
  private async refreshViewerVisualsFromStore(): Promise<void> {
    const [assemblies, workPackages] = await Promise.all([
      firstValueFrom(this.assemblyFacade.allAssemblies$),
      firstValueFrom(this.assemblyFacade.allWorkPackages$),
    ]);
    await this.viewerStateMachine.applyVisualRules(this.viewerIntegration, assemblies, workPackages);
  }

  // ============================================
  // LIST MODE
  // ============================================

  async onShowCreateForm(): Promise<void> {
    if (!this.allowFabricationCreate()) {
      return;
    }
    await this.collapseInlineWpExpansionIfNeeded();
    this.editingWorkPackage.set(null);
    this.selectedWorkPackageId.set(null);

    // Capture any pre-existing viewer selection so it survives the mode transition.
    // enterWpFormMode calls enterAssemblyCreationMode which may trigger a viewer
    // re-render that fires a spurious empty-selection event, wiping the facade state.
    const preExistingSelection = [...this.selectedElementIds()];

    this.showForm.set(true);
    await this.enterWpFormMode();

    // Restore only unassigned parts; deselect any that belong to existing assemblies/WPs
    const assignedIds = this.viewerStateMachine.getAssignedElementIds();
    const unassignedPreSelection = preExistingSelection.filter((id) => !assignedIds.has(id));
    if (unassignedPreSelection.length > 0) {
      this.assemblyFacade.setSelectedElements(unassignedPreSelection);
      await this.viewerIntegration.selectElementsInViewer(unassignedPreSelection);
    } else if (preExistingSelection.length > 0) {
      this.assemblyFacade.clearSelectedElements();
      this.viewerIntegration.clearViewerSelection();
    }

    this.createRequested.emit();
  }

  async onWorkPackageClick(wp: IFabItem): Promise<void> {
    const assemblies = this.allAssemblies();
    const workPackages = this.workPackages();

    if (this.expandedWpId() === wp.id) {
      this.expandedWpId.set(null);
      this.looseComponentsPanelActive.set(false);
      this.looseActiveGroupId.set(null);
      this.selectedWorkPackageId.set(null);
      this.viewerIntegration.clearViewerSelection();
      if (this.viewerStateMachine.currentState() === ViewerState.WorkPackageFocus) {
        this.viewerStateMachine.exitWorkPackageFocus();
      }
      await this.viewerStateMachine.applyVisualRules(this.viewerIntegration, assemblies, workPackages);
      this.workPackageClicked.emit(wp);
      return;
    }

    if (this.viewerStateMachine.currentState() === ViewerState.WorkPackageFocus) {
      this.viewerStateMachine.exitWorkPackageFocus();
    }

    this.expandedWpId.set(wp.id);
    this.looseComponentsPanelActive.set(false);
    this.selectedWorkPackageId.set(wp.id);

    const elementIds = collectWorkPackageElementIds(wp, assemblies);
    if (elementIds.length > 0) {
      await this.viewerIntegration.selectAndZoomToElements(elementIds);
    }

    await this.viewerStateMachine.applyVisualRules(this.viewerIntegration, assemblies, workPackages);
    this.workPackageClicked.emit(wp);
  }

  async onLooseComponentsClicked(event: { workPackageId: string; elementIds: string[] }): Promise<void> {
    this.viewerStateMachine.clearAssemblySubFocus();
    this.looseActiveGroupId.set(null);
    if (event.elementIds.length > 0) {
      await this.viewerIntegration.selectAndZoomToElements(event.elementIds);
      this.assemblyFacade.setSelectedElements(event.elementIds);
    }
    // After selection matches loose parts, so viewerAssemblySubFocusId clears before we flag loose UI
    // (avoids the asm-subfocus effect fighting panel state).
    this.looseComponentsPanelActive.set(true);
    this.looseComponentsClicked.emit(event);
  }

  async onAssemblySelectedInWp(assembly: IFabItem): Promise<void> {
    this.looseComponentsPanelActive.set(false);
    this.looseActiveGroupId.set(null);
    if (assembly.itemIds?.length) {
      await this.viewerIntegration.selectAndZoomToElements(assembly.itemIds);
      this.assemblyFacade.setSelectedElements(assembly.itemIds);
    }
  }

  async onAssemblyDeleteInWp(assembly: IFabItem): Promise<void> {
    this.viewerStateMachine.clearAssemblySubFocus();
    this.assemblyFacade.deleteAssembly(assembly.id);
    await this.viewerStateMachine.applyVisualRules(this.viewerIntegration, this.allAssemblies(), this.workPackages());
  }

  async onAssemblyEditInWp(assembly: IFabItem): Promise<void> {
    this.editingAssemblyInWp.set(assembly);
    this.showAssemblyForm.set(true);

    // Exclude the editing assembly so its elements stay visible
    const otherAssemblies = this.allAssemblies().filter((a) => a.id !== assembly.id);

    // AssemblyCreation is only reachable from WorkPackageFocus (not WorkPackageMode).
    // Ensure the correct WP is focused before entering assembly creation.
    if (this.viewerStateMachine.currentState() !== ViewerState.WorkPackageFocus) {
      const wpId = assembly.workPackageId || this.expandedWpId() || '';
      if (wpId) {
        const wp = this.workPackages().find((w) => w.id === wpId);
        this.viewerStateMachine.focusWorkPackage(wpId, wp?.name);
      }
    }
    this.viewerStateMachine.enterAssemblyCreation();

    const assignedIds = new Set<string>();
    for (const a of otherAssemblies) {
      if (a.itemIds) a.itemIds.forEach((id) => assignedIds.add(id));
    }
    this.viewerStateMachine.setAssignedElementIds(assignedIds);
    await this.applyWpScopedAssemblyCreationVisuals();

    if (assembly.itemIds?.length) {
      this.assemblyFacade.setSelectedElements(assembly.itemIds);
      await this.viewerIntegration.selectElementsInViewer(assembly.itemIds);
    }
  }

  async onCreateAssemblyInWp(wpId: string): Promise<void> {
    if (!this.allowFabricationCreate()) {
      return;
    }
    this.assemblyCreationWpId.set(wpId);
    this.showAssemblyForm.set(true);

    this.assemblyFacade.clearSelectedElements();
    this.viewerIntegration.clearViewerSelection();

    // AssemblyCreation is only reachable from WorkPackageFocus (not WorkPackageMode).
    // Ensure the correct WP is focused before entering assembly creation.
    if (this.viewerStateMachine.currentState() !== ViewerState.WorkPackageFocus) {
      const wp = this.workPackages().find((w) => w.id === wpId);
      this.viewerStateMachine.focusWorkPackage(wpId, wp?.name);
    }
    this.viewerStateMachine.enterAssemblyCreation();

    const assignedIds = new Set<string>();
    for (const a of this.allAssemblies()) {
      if (a.itemIds) a.itemIds.forEach((id) => assignedIds.add(id));
    }
    this.viewerStateMachine.setAssignedElementIds(assignedIds);
    await this.applyWpScopedAssemblyCreationVisuals();

    if (this.looseComponentsPanelActive()) {
      const loose = this.getLoosePartElementIdsForWpId(wpId);
      if (loose.length > 0) {
        this.assemblyFacade.setSelectedElements(loose);
        await this.viewerIntegration.selectElementsInViewer(loose);
      }
    }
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

      // Exit WorkPackageFocus if it was entered automatically for assembly creation
      if (
        this.viewerStateMachine.currentState() === ViewerState.WorkPackageFocus &&
        !this.viewerStateMachine.softFocusMode()
      ) {
        this.viewerStateMachine.exitWorkPackageFocus();
      }

      await firstValueFrom(
        merge(
          this.assemblyFacade.updateAssemblySuccess$.pipe(map(() => void 0)),
          this.assemblyFacade.updateAssemblyFailure$.pipe(map(() => void 0))
        ).pipe(take(1))
      );
      const assemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$.pipe(take(1)));
      const wps = await firstValueFrom(this.assemblyFacade.allWorkPackages$.pipe(take(1)));
      await this.viewerStateMachine.applyVisualRules(this.viewerIntegration, assemblies, wps);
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
    this.viewerIntegration.clearViewerSelection();

    // If WorkPackageFocus was entered automatically for assembly creation (not via an explicit
    // user focus action), exit back to WorkPackageMode to avoid unexpected ghosting.
    if (
      this.viewerStateMachine.currentState() === ViewerState.WorkPackageFocus &&
      !this.viewerStateMachine.softFocusMode()
    ) {
      this.viewerStateMachine.exitWorkPackageFocus();
    }

    await this.viewerStateMachine.applyVisualRules(this.viewerIntegration, this.allAssemblies(), this.workPackages());
  }

  async onCreateAssemblyFromLoose(wpId: string): Promise<void> {
    this.looseComponentsPanelActive.set(true);
    await this.onCreateAssemblyInWp(wpId);
  }

  onEditWorkPackage(wp: IFabItem): void {
    void this.collapseInlineWpExpansionIfNeeded();
    this.editingUnassignedWorkPackageId.set(null);
    // Enrich the IFabItem with fields that only live in WorkPackagesService
    // (IFabItem carries no workshop or Corsa-level status).
    const wpRecord = this.wpService.workPackages().find((w) => w.id === wp.id);
    const enriched: Record<string, unknown> = {};
    if (wpRecord?.workshopAssignments?.[0]?.workshopSlug) {
      enriched['workshopSlug'] = wpRecord.workshopAssignments[0].workshopSlug;
    }
    if (wpRecord?.status) {
      enriched['status'] = wpRecord.status;
    }
    if (wpRecord?.vdcDueDate) {
      enriched['vdcDueDate'] = wpRecord.vdcDueDate instanceof Date ? wpRecord.vdcDueDate : new Date(wpRecord.vdcDueDate);
    }
    if (wpRecord?.fabricationStartDate) {
      enriched['fabricationStartDate'] = wpRecord.fabricationStartDate instanceof Date ? wpRecord.fabricationStartDate : new Date(wpRecord.fabricationStartDate);
    }
    this.editingWorkPackage.set(
      Object.keys(enriched).length > 0 ? ({ ...wp, ...enriched } as IFabItem) : wp
    );
    this.selectedWorkPackageId.set(null);
    this.assemblyFacade.clearSelectedElements();
    this.showForm.set(true);
    this.enterWpFormMode();
  }

  onEditUnassignedWorkPackage(wp: WorkPackage): void {
    if (!this.allowFabricationCreate()) return;

    void this.collapseInlineWpExpansionIfNeeded();

    const fabItem = mapWorkPackageToFabItem(wp, this.nextWpColor());
    this.assemblyFacade.importExternalWorkPackage(fabItem);
    this.onEditWorkPackage(fabItem);
    this.editingUnassignedWorkPackageId.set(wp.id);
  }

  onDeleteWorkPackage(wp: IFabItem): void {
    if (this.expandedWpId() === wp.id) {
      void this.collapseInlineWpExpansionIfNeeded();
    }
    this.assemblyFacade.deleteWorkPackage(wp.id);
  }

  // ============================================
  // CREATE MODE — single submit
  // ============================================

  onFormCreated(formData: WorkPackageFormData): void {
    const request: WorkPackageCreateRequest = {
      name: formData.name,
      endDate: formData.endDate ? new Date(formData.endDate) : undefined,
      color: formData.color,
      description: formData.description || undefined,
      status: formData.status,
      tags: formData.tags?.length ? formData.tags : undefined,
      workshopSlug: formData.workshopSlug || undefined,
      vdcDueDate: formData.vdcDueDate || undefined,
      fabricationStartDate: formData.fabricationStartDate || undefined,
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

    // Update the NgRx store (viewer 3D state / colorization).
    const request: WorkPackageUpdateRequest = {
      workPackageId: editing.id,
      name: data.name,
      endDate: data.endDate ? new Date(data.endDate) : new Date(),
      color: data.color,
      description: data.description || undefined,
      status: data.status,
      tags: data.tags,
      vdcDueDate: data.vdcDueDate || undefined,
      fabricationStartDate: data.fabricationStartDate || undefined,
    };
    this.assemblyFacade.updateWorkPackage(request);

    // Mirror all editable fields back to WorkPackagesService so the WP list table
    // (which uses a separate signal store) reflects the changes made in the 3D panel.
    this.wpService.updateWorkPackage(editing.id, {
      name: data.name,
      description: data.description,
      status: data.status,
      tags: data.tags,
      dueDate: data.endDate || undefined,
      vdcDueDate: data.vdcDueDate || undefined,
      fabricationStartDate: data.fabricationStartDate || undefined,
      workshopSlug: data.workshopSlug || undefined,
    }).subscribe();
  }

  onAssembliesSubmitted(data: WorkPackageAssemblyData): void {
    const wpId = this.editingWorkPackage()?.id;
    if (!wpId) return;
    const newIds = new Set(data.assemblyIds);
    const currentIds = new Set(
      this.allAssemblies()
        .filter((a) => a.workPackageId === wpId)
        .map((a) => a.id)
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

    const assemblyIds = this.wpForm ? [...this.wpForm.selectedAssemblyIds()] : [];
    if (assemblyIds.length > 0 || data.looseElementIds.length > 0) {
      void this.persistModelAssignmentToListAndRuntime(wp.id, assemblyIds, data.looseElementIds);
    }
  }

  onCancelForm(): void {
    this.exitFormMode();
  }

  /** Trigger form submission from outside (e.g. header checkmark button). */
  submitForm(): void {
    if (this.wpForm && this.showForm()) {
      if (this.wpForm.isCreateMode()) {
        this.wpForm.onCreate();
        return;
      }
      this.onUnassignedSaveAllRequested();
    }
  }

  onUnassignedSaveAllRequested(): void {
    if (this.editingUnassignedWorkPackageId() && this.hasPendingModelAssignments()) {
      this.openAssignConfirmModal();
      return;
    }
    this.wpForm?.onSaveAll();
  }

  onAssignConfirmCancel(): void {
    this.closeAssignConfirmModal();
  }

  onAssignConfirmAccepted(): void {
    this.closeAssignConfirmModal();
    void this.completeUnassignedAssignmentSave();
  }

  onAssignConfirmModalClose(): void {
    // No-op: user dismissed via ESC or backdrop.
  }
  onClearSelection(): void {
    this.assemblyFacade.clearSelectedElements();
  }
  onRemoveElement(elementId: string): void {
    this.assemblyFacade.removeFromSelection([elementId]);
  }
  onSelectionSync(elementIds: string[]): void {
    this.assemblyFacade.setSelectedElements(elementIds);
  }

  // ============================================
  // HELPERS
  // ============================================

  private showCreateSuccess(name: string, wpId: string): void {
    if (this.successTimer) clearTimeout(this.successTimer);
    this.lastCreatedName.set(name);
    this.lastCreatedWpId.set(wpId);
    this.showSuccessToast.set(true);
    this.scrollFormToTop();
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

  private showSaveSuccess(name: string, wpId: string): void {
    if (this.savedTimer) clearTimeout(this.savedTimer);
    this.lastSavedName.set(name);
    this.lastSavedWpId.set(wpId);
    this.showSavedToast.set(true);
    this.scrollFormToTop();
    this.savedTimer = setTimeout(() => {
      this.dismissSavedToast();
    }, 2500);
  }

  private scrollFormToTop(): void {
    const tabContent = (this.elRef.nativeElement as HTMLElement).querySelector('.tab-content');
    if (tabContent) {
      tabContent.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  private dismissSavedToast(): void {
    this.showSavedToast.set(false);
    this.lastSavedName.set(null);
    this.lastSavedWpId.set(null);
    if (this.savedTimer) {
      clearTimeout(this.savedTimer);
      this.savedTimer = null;
    }
  }

  /** Dev-only: export full store state as TypeScript for pasting into seed builders. */
  async onCopySeedToClipboard(): Promise<void> {
    const panelId = this.viewerIntegration.getCurrentModelId();
    const [storeWps, storeAssemblies] = await Promise.all([
      firstValueFrom(this.assemblyFacade.allWorkPackages$.pipe(take(1))),
      firstValueFrom(this.assemblyFacade.allAssemblies$.pipe(take(1))),
    ]);
    const text = panelId
      ? exportStoreSnapshotForModel(panelId, storeWps, storeAssemblies)
      : exportSeedSnapshot();
    try {
      await navigator.clipboard.writeText(text);
      if (this.copySeedToastTimer) clearTimeout(this.copySeedToastTimer);
      this.copySeedToastMessage.set('Seed copied to clipboard');
      this.showCopySeedToast.set(true);
      this.copySeedToastTimer = setTimeout(() => {
        this.showCopySeedToast.set(false);
        this.copySeedToastMessage.set(null);
        this.copySeedToastTimer = null;
      }, 3500);
    } catch {
      if (this.copySeedToastTimer) clearTimeout(this.copySeedToastTimer);
      this.copySeedToastMessage.set('Copy failed — check browser clipboard permissions');
      this.showCopySeedToast.set(true);
      this.copySeedToastTimer = setTimeout(() => {
        this.showCopySeedToast.set(false);
        this.copySeedToastMessage.set(null);
        this.copySeedToastTimer = null;
      }, 3500);
    }
  }

  /**
   * Collapse inline WP expansion and restore WorkPackageMode visuals.
   * Safe to call when not expanded or not in WorkPackageFocus.
   */
  private async collapseInlineWpExpansionIfNeeded(): Promise<void> {
    if (!this.expandedWpId()) return;
    this.expandedWpId.set(null);
    this.looseComponentsPanelActive.set(false);
    this.looseActiveGroupId.set(null);
    this.showGroupForm.set(false);
    if (this.viewerStateMachine.currentState() === ViewerState.WorkPackageFocus) {
      this.viewerStateMachine.exitWorkPackageFocus();
      await this.viewerStateMachine.applyVisualRules(
        this.viewerIntegration,
        this.allAssemblies(),
        this.workPackages()
      );
    }
  }

  /**
   * WP-scoped GROUP creation visuals.
   *
   * Filters the viewer to the expanded WP's elements, then colors them by assembly so
   * the user can visually distinguish the assemblies they can add to the new group.
   * Elements already claimed by another group (or belonging to another WP) are ghosted
   * via `colorizeByAssemblies`' built-in handling of unassigned ids.
   */
  private async applyWpScopedGroupCreationVisuals(wpId: string): Promise<void> {
    const assemblies = this.allAssemblies();
    const workPackages = this.workPackages();
    const focusedIds = this.viewerStateMachine.getFocusedElementIds(assemblies, workPackages) ?? [];
    this.viewerStateMachine.setAssemblyCreationAllowedElementIds(focusedIds);

    await this.viewerIntegration.showAllElements();
    if (focusedIds.length > 0) {
      await this.viewerIntegration.applyFilter(focusedIds);
    }

    // Only ungrouped assemblies in this WP get their assembly color — grouped
    // assemblies fall through to the ghost bucket inside `colorizeByAssemblies`.
    const ungroupedWpAssemblies = assemblies.filter(
      (a) => a.workPackageId === wpId && !a.workPackageGroupId
    );
    const ungroupedLooseIds = this.getLoosePartElementIdsForWpId(wpId);

    await this.viewerIntegration.colorizeByAssemblies(
      ungroupedWpAssemblies,
      focusedIds,
      ungroupedLooseIds
    );
  }

  /**
   * WP-scoped assembly creation/edit visuals (matches Focus page; does not use applyVisualRules
   * so we keep the WP filter while AssemblyCreation selection/interception applies).
   */
  private async applyWpScopedAssemblyCreationVisuals(): Promise<void> {
    const assemblies = this.allAssemblies();
    const workPackages = this.workPackages();
    const focusedIds = this.viewerStateMachine.getFocusedElementIds(assemblies, workPackages) ?? [];
    this.viewerStateMachine.setAssemblyCreationAllowedElementIds(focusedIds);

    const assigned = this.viewerStateMachine.getAssignedElementIds();
    await this.viewerIntegration.showAllElements();
    await this.viewerIntegration.clearAllColors();
    if (focusedIds.length > 0) {
      await this.viewerIntegration.applyFilter(focusedIds);
    }
    const ghostIds = focusedIds.filter((id) => assigned.has(id));
    if (ghostIds.length > 0) {
      await this.viewerIntegration.setElementsGhosted(ghostIds);
    }
  }

  private async reapplyInlineAssemblyCreationVisualsAfterCreate(): Promise<void> {
    if (!this.showAssemblyForm() || !this.assemblyCreationWpId()) return;
    const assemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$.pipe(take(1)));
    const wps = await firstValueFrom(this.assemblyFacade.allWorkPackages$.pipe(take(1)));
    const assignedIds = new Set<string>();
    for (const a of assemblies) {
      if (a.itemIds) a.itemIds.forEach((id) => assignedIds.add(id));
    }
    this.viewerStateMachine.setAssignedElementIds(assignedIds);
    const focusedIds = this.viewerStateMachine.getFocusedElementIds(assemblies, wps) ?? [];
    this.viewerStateMachine.setAssemblyCreationAllowedElementIds(focusedIds);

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

  private getLoosePartElementIdsForWpId(wpId: string): string[] {
    const wp = this.workPackages().find((w) => w.id === wpId);
    if (!wp?.children) return [];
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

  async onStartCreateGroup(wp: IFabItem): Promise<void> {
    if (!this.allowFabricationCreate()) return;
    if (this.showAssemblyForm()) {
      await this.onCancelAssemblyForm();
    }
    if (this.expandedWpId() !== wp.id) {
      await this.onWorkPackageClick(wp);
    }
    this.showGroupForm.set(true);
    this.assemblyFacade.clearSelectedElements();
    this.viewerIntegration.clearViewerSelection();

    // AssemblyCreation is only reachable from WorkPackageFocus (not WorkPackageMode).
    // Ensure the correct WP is focused before entering assembly creation.
    if (this.viewerStateMachine.currentState() !== ViewerState.WorkPackageFocus) {
      this.viewerStateMachine.focusWorkPackage(wp.id, wp.name);
    }
    this.viewerStateMachine.enterAssemblyCreation();

    // For GROUP creation inside a WP, only elements that are truly unavailable
    // should be flagged as "assigned" (ghosted/unselectable):
    //   - Elements in OTHER work packages' assemblies
    //   - Elements in assemblies that already belong to a group in THIS WP
    //   - Loose parts already placed in a group in THIS WP
    // Ungrouped assemblies and ungrouped loose parts in THIS WP remain selectable,
    // so the user can pick them to form the new group.
    const assignedIds = new Set<string>();
    for (const a of this.allAssemblies()) {
      if (!a.itemIds?.length) continue;
      if (a.workPackageId && a.workPackageId !== wp.id) {
        a.itemIds.forEach((id) => assignedIds.add(id));
        continue;
      }
      if (a.workPackageId === wp.id && a.workPackageGroupId) {
        a.itemIds.forEach((id) => assignedIds.add(id));
      }
    }
    if (wp.children) {
      const looseContainer = wp.children.find((c) => c.fabItemType === 'loose');
      if (looseContainer?.children) {
        for (const lc of looseContainer.children) {
          if (lc.fabItemType !== 'lc') continue;
          if (lc.workPackageGroupId && lc.itemIds) {
            lc.itemIds.forEach((id) => assignedIds.add(id));
          }
        }
      }
    }
    this.viewerStateMachine.setAssignedElementIds(assignedIds);
    await this.applyWpScopedGroupCreationVisuals(wp.id);
  }

  async onCancelGroupForm(): Promise<void> {
    this.showGroupForm.set(false);
    await this.finishInlineGroupOrAssemblyCreationVisuals();
  }

  async onGroupFormSubmitted(data: WorkPackageGroupFormData): Promise<void> {
    const wpId = this.expandedWpId();
    if (!wpId) return;
    this.assemblyFacade.createWorkPackageGroup(wpId, data.name, data.assemblyIds, data.elementIds);
    this.showGroupForm.set(false);
    await this.finishInlineGroupOrAssemblyCreationVisuals();
  }

  onClearViewerSelectionForGroupForm(): void {
    this.assemblyFacade.clearSelectedElements();
    this.viewerIntegration.clearViewerSelection();
  }

  /**
   * Bidirectional checkbox ↔ viewer selection sync.
   *
   * Called when the user ticks / unticks an assembly or loose-component row in the
   * group form. We compute the next full viewer selection by applying the requested
   * add/remove deltas to the current selection, then push it through both the facade
   * (NgRx store) and the viewer integration so the 3D highlight and the derived
   * checkbox state stay in lock step.
   */
  async onGroupSelectionToggle(payload: { toAdd?: string[]; toRemove?: string[] }): Promise<void> {
    const next = new Set(this.selectedElementIds());
    if (payload.toAdd?.length) {
      for (const id of payload.toAdd) next.add(id);
    }
    if (payload.toRemove?.length) {
      for (const id of payload.toRemove) next.delete(id);
    }
    const ids = [...next];
    this.assemblyFacade.setSelectedElements(ids);
    if (ids.length === 0) {
      this.viewerIntegration.clearViewerSelection();
      return;
    }
    await this.viewerIntegration.selectElementsInViewer(ids);
  }

  onGroupRename(payload: { workPackageId: string; groupId: string; name: string }): void {
    this.assemblyFacade.updateWorkPackageGroup({
      workPackageId: payload.workPackageId,
      groupId: payload.groupId,
      name: payload.name,
    });
  }

  async onGroupDelete(payload: { workPackageId: string; groupId: string }): Promise<void> {
    this.assemblyFacade.deleteWorkPackageGroup(payload.workPackageId, payload.groupId);
    await this.viewerStateMachine.applyVisualRules(
      this.viewerIntegration,
      this.allAssemblies(),
      this.workPackages()
    );
  }

  async onGroupLooseComponentsClicked(event: {
    workPackageId: string;
    groupId: string;
    elementIds: string[];
  }): Promise<void> {
    this.viewerStateMachine.clearAssemblySubFocus();
    this.looseActiveGroupId.set(event.groupId);
    if (event.elementIds.length > 0) {
      await this.viewerIntegration.selectAndZoomToElements(event.elementIds);
      this.assemblyFacade.setSelectedElements(event.elementIds);
    }
    this.looseComponentsPanelActive.set(true);
    this.looseComponentsClicked.emit({
      workPackageId: event.workPackageId,
      elementIds: event.elementIds,
    });
  }

  private async finishInlineGroupOrAssemblyCreationVisuals(): Promise<void> {
    this.viewerStateMachine.exitAssemblyCreation();
    this.viewerStateMachine.setAssignedElementIds(new Set());
    this.assemblyFacade.clearSelectedElements();
    this.viewerIntegration.clearViewerSelection();
    if (this.viewerStateMachine.currentState() === ViewerState.WorkPackageFocus) {
      await this.viewerStateMachine.applyVisualRules(
        this.viewerIntegration,
        this.allAssemblies(),
        this.workPackages()
      );
    }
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

  private hasPendingModelAssignments(): boolean {
    const form = this.wpForm;
    if (!form) return false;
    return form.selectedAssemblyIds().size > 0 || form.selectedElementIds().length > 0;
  }

  private resolveCurrentModelName(): string {
    const panelId = this.viewerIntegration.getCurrentModelId();
    if (!panelId) return 'this model';
    const loaded = this.viewerModelLoading.getLoadedModels();
    const match = loaded.find((model) => model.modelId === panelId);
    return match?.modelName || panelId;
  }

  private getAssignConfirmDialogEl(): HTMLDialogElement | null {
    return document.getElementById(this.assignConfirmModalId) as HTMLDialogElement | null;
  }

  private openAssignConfirmModal(): void {
    this.getAssignConfirmDialogEl()?.showModal();
  }

  private closeAssignConfirmModal(): void {
    this.getAssignConfirmDialogEl()?.close();
  }

  private async completeUnassignedAssignmentSave(): Promise<void> {
    const wpId = this.editingUnassignedWorkPackageId();
    const form = this.wpForm;
    if (!wpId || !form) return;

    const assemblyIds = [...form.selectedAssemblyIds()];
    const looseElementIds = [...form.selectedElementIds()];

    form.onSaveAll();
    await this.persistModelAssignmentToListAndRuntime(wpId, assemblyIds, looseElementIds);
    this.editingUnassignedWorkPackageId.set(null);
  }

  private async persistModelAssignmentToListAndRuntime(
    wpId: string,
    assemblyIds: string[],
    looseElementIds: string[]
  ): Promise<void> {
    if (assemblyIds.length === 0 && looseElementIds.length === 0) return;

    const tcId = await firstValueFrom(this.projectsFacade.selectedProjectId$.pipe(take(1)));
    const panelId = this.viewerIntegration.getCurrentModelId();

    const [storeWps, storeAssemblies] = await Promise.all([
      firstValueFrom(this.assemblyFacade.allWorkPackages$.pipe(take(1))),
      firstValueFrom(this.assemblyFacade.allAssemblies$.pipe(take(1))),
    ]);

    this.wpService
      .syncWorkPackageFabricationScope(wpId, {
        assemblyCount: assemblyIds.length,
        totalItems: countFabricationScopeElements(assemblyIds, looseElementIds, storeAssemblies),
      })
      .subscribe();

    if (!tcId || !panelId) return;

    const fabWp = storeWps.find((wp) => wp.id === wpId);
    if (!fabWp) return;

    if (!findRuntimeModelKeyForWorkPackageId(wpId)) {
      this.wpService.syncViewerCreatedFabWorkPackage(fabWp, tcId, panelId);
    }

    const assignedAssemblies = storeAssemblies.filter((assembly) => assembly.workPackageId === wpId);
    if (assignedAssemblies.length > 0) {
      appendRuntimeFabricationForModel(panelId, fabWp, assignedAssemblies);
    } else if (assemblyIds.length > 0) {
      appendRuntimeFabricationForModel(panelId, fabWp, []);
    }
  }
}
