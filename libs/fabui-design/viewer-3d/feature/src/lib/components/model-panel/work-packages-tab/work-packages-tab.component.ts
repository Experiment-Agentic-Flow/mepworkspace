import { Component, input, output, signal, computed, inject } from '@angular/core';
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
  ViewerIntegrationService,
  WorkPackageCreateRequest,
  WorkPackageUpdateRequest,
  getNextWorkPackageColor,
} from '@hcworkspace/fabui-design/shared/data-access';
import {
  WorkPackageFormComponent,
  WorkPackageFormData,
  WorkPackageDetailsData,
  WorkPackageAssemblyData,
  WorkPackageLooseData,
} from './components/work-package-form/work-package-form.component';
import { WorkPackageListComponent } from './components/work-package-list/work-package-list.component';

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
  ],
  template: `
    <div class="tab-content">
      @if (showForm()) {
        <!-- Create / Edit header -->
        <div class="creation-mode-header">
          <span class="creation-mode-title">
            {{ editingWorkPackage() ? 'Edit Work Package' : 'Create Work Package' }}
          </span>
          <modus-wc-button
            variant="outlined"
            color="primary"
            size="sm"
            (buttonClick)="onCancelForm()">
            {{ editingWorkPackage() ? 'Done' : 'Cancel' }}
          </modus-wc-button>
        </div>

        <fabui-work-package-form
          [nextColor]="editingWorkPackage()?.workPackageColor || nextWpColor()"
          [loading]="loading()"
          [editingWorkPackage]="editingWorkPackage()"
          [existingCount]="workPackages().length"
          [allAssemblies]="allAssemblies()"
          [allWorkPackages]="workPackages()"
          [selectedElementIds]="selectedElementIds()"
          [loosePartToWpMap]="loosePartToWpMap()"
          (formCreated)="onFormCreated($event)"
          (detailsSubmitted)="onDetailsSubmitted($event)"
          (assembliesSubmitted)="onAssembliesSubmitted($event)"
          (looseElementsSubmitted)="onLooseElementsSubmitted($event)"
          (cancelRequested)="onCancelForm()"
          (clearSelectionRequested)="onClearSelection()"
          (removeElementRequested)="onRemoveElement($event)">
        </fabui-work-package-form>
      } @else {
        <!-- Create button (visible when form is not active) -->
        <div class="create-button-section">
          <modus-wc-button
            variant="filled" color="primary" size="md" [fullWidth]="true"
            (buttonClick)="onShowCreateForm()">
            <modus-wc-icon name="add" decorative size="sm"></modus-wc-icon>
            Create New Work Package
          </modus-wc-button>
        </div>
      }

      @if (loading()) {
        <div class="loading-state">
          <modus-wc-progress [value]="50" [indeterminate]="true"></modus-wc-progress>
          <p>Loading work packages...</p>
        </div>
      } @else if (error()) {
        <div class="inline-alert">
          <modus-wc-alert variant="error" [alertTitle]="error()!" icon="warning"></modus-wc-alert>
        </div>
      }

      <!-- Work Package List (always visible) -->
      <fabui-work-package-list
        [workPackages]="workPackages()"
        [allAssemblies]="allAssemblies()"
        [activeWorkPackageId]="editingWorkPackage()?.id || selectedWorkPackageId()"
        [disabled]="showForm()"
        (workPackageClicked)="onWorkPackageClick($event)"
        (editRequested)="onEditWorkPackage($event)"
        (deleteRequested)="onDeleteWorkPackage($event)">
      </fabui-work-package-list>
    </div>
  `,
  styleUrl: './work-packages-tab.component.scss',
})
export class WorkPackagesTabComponent {
  private assemblyFacade = inject(AssemblyFacade);
  private viewerIntegration = inject(ViewerIntegrationService);

  // Inputs
  readonly workPackages = input<IFabItem[]>([]);
  readonly allAssemblies = input<IFabItem[]>([]);
  readonly loading = input<boolean>(false);
  readonly error = input<string | null>(null);
  readonly selectedElementIds = input<string[]>([]);

  // Outputs
  readonly createRequested = output<void>();
  readonly workPackageClicked = output<IFabItem>();

  // Local state
  readonly showForm = signal(false);
  readonly editingWorkPackage = signal<IFabItem | null>(null);
  readonly selectedWorkPackageId = signal<string | null>(null);
  readonly loosePartToWpMap = signal<Record<string, string>>({});

  // Pending form data for post-create assignments
  private pendingFormData: WorkPackageFormData | null = null;

  // Computed
  readonly usedWpColors = computed(() =>
    this.workPackages().map((wp) => wp.workPackageColor).filter((c): c is string => !!c)
  );
  readonly nextWpColor = computed(() => getNextWorkPackageColor(this.usedWpColors()));

  constructor() {
    // Create success — apply pending assignments, then close form
    this.assemblyFacade.createWorkPackageSuccess$
      .pipe(takeUntilDestroyed())
      .subscribe(({ workPackage }) => {
        if (this.pendingFormData) {
          this.applyAssignments(workPackage.id, this.pendingFormData);
          this.pendingFormData = null;
        }
        // Close the form and return to the list
        this.exitFormMode();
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
  }

  // ============================================
  // VIEWER MODE
  // ============================================

  private async enterWpFormMode(): Promise<void> {
    const editingWpId = this.editingWorkPackage()?.id || null;

    // Collect element IDs that should be hidden/non-selectable:
    // - Loose elements from OTHER work packages (can't belong to two WPs)
    // - Assembly elements from assemblies already assigned to OTHER WPs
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
    // Also hide elements of assemblies assigned to OTHER work packages
    for (const assembly of this.allAssemblies()) {
      if (assembly.workPackageId && assembly.workPackageId !== editingWpId) {
        if (assembly.itemIds) {
          excludeIds.push(...assembly.itemIds);
        }
      }
    }

    // Don't ghost ALL assembly elements — in WP mode, users can select
    // assembly parts to auto-add that assembly. Only ghost the excluded ones.
    await this.viewerIntegration.enterAssemblyCreationMode([], excludeIds);

    // If editing, pre-select the WP's existing loose parts in the viewer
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

  private exitFormMode(): void {
    this.editingWorkPackage.set(null);
    this.selectedWorkPackageId.set(null);
    this.showForm.set(false);
    this.viewerIntegration.exitAssemblyCreationMode('default', this.allAssemblies(), this.workPackages());
    this.assemblyFacade.clearSelectedElements();
  }

  // ============================================
  // LIST MODE
  // ============================================

  onShowCreateForm(): void {
    this.editingWorkPackage.set(null);
    this.selectedWorkPackageId.set(null);
    this.assemblyFacade.clearSelectedElements();
    this.showForm.set(true);
    this.enterWpFormMode();
    this.createRequested.emit();
  }

  async onWorkPackageClick(wp: IFabItem): Promise<void> {
    // Toggle selection: clicking the same WP deselects it
    const currentId = this.selectedWorkPackageId();
    if (currentId === wp.id) {
      this.selectedWorkPackageId.set(null);
      await this.viewerIntegration.clearAllColors();
      return;
    }

    this.selectedWorkPackageId.set(wp.id);

    const elementIds = this.collectWorkPackageElementIds(wp);
    console.log(`[WorkPackagesTab] onWorkPackageClick: wp="${wp.name}", elements=${elementIds.length}`);

    if (elementIds.length > 0) {
      // Colorize the WP's elements, then select & zoom to fit
      if (wp.workPackageColor) {
        await this.viewerIntegration.clearAllColors();
        await this.viewerIntegration.colorizeElements(elementIds, wp.workPackageColor);
      }
      await this.viewerIntegration.selectAndZoomToElements(elementIds);
    }
    this.workPackageClicked.emit(wp);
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
      startDate: formData.startDate ? new Date(formData.startDate) : new Date(),
      endDate: formData.endDate ? new Date(formData.endDate) : new Date(),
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
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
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
