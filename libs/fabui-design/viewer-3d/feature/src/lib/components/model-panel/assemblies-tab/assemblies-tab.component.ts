import { Component, input, output, signal, computed, inject, OnInit, effect } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ModusWcButtonComponent, ModusWcBadgeComponent, ModusWcIconComponent, ModusWcAlertComponent } from '@hcworkspace/fabui-design/ui-components';
import { 
  IFabItem, 
  AssemblyPreview, 
  DomainType, 
  AssemblyFacade,
  AssemblyCreateRequest,
  AssemblyUpdateRequest,
  ViewerIntegrationService,
  getNextAssemblyColor
} from '@hcworkspace/fabui-design/shared/data-access';
// Child components
import { SelectionSectionComponent } from './components/selection-section/selection-section.component';
import { AssemblyFormComponent, AssemblyFormData } from './components/assembly-form/assembly-form.component';
import { AssemblyListComponent } from './components/assembly-list/assembly-list.component';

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
    DecimalPipe, 
    ModusWcButtonComponent, 
    ModusWcBadgeComponent,
    ModusWcIconComponent,
    ModusWcAlertComponent,
    SelectionSectionComponent,
    AssemblyFormComponent,
    AssemblyListComponent
  ],
  template: `
    <div class="tab-content">
      <!-- Creation Mode: active when user clicks "Create New Assembly" -->
      @if (showCreateForm()) {
        <!-- Creation/Edit mode header -->
        <div class="creation-mode-header">
          <span class="creation-mode-title">{{ editingAssembly() ? 'Editing Assembly' : 'Creating Assemblies' }}</span>
          <modus-wc-button
            variant="outlined"
            color="primary"
            size="sm"
            (buttonClick)="onCancelCreate()">
            Done
          </modus-wc-button>
        </div>

        <!-- Validation error alert -->
        @if (creationError()) {
          <div class="inline-alert">
            <modus-wc-alert
              variant="error"
              [alertTitle]="creationError()!"
              icon="warning">
            </modus-wc-alert>
          </div>
        }

        <!-- WP conflict warning -->
        @if (wpConflictWarning()) {
          <div class="inline-alert">
            <modus-wc-alert
              variant="warning"
              [alertTitle]="wpConflictWarning()!"
              icon="warning">
            </modus-wc-alert>
          </div>
        }

        <!-- Inline instruction alert -->
        @if (selectedElementIds().length === 0 && !creationError() && !wpConflictWarning()) {
          <div class="inline-alert">
            <modus-wc-alert
              variant="info"
              alert-title="Select parts in the 3D viewer to create an assembly"
              icon="cursor">
            </modus-wc-alert>
          </div>
        }

        <!-- Selection details (always visible in creation mode) -->
        <fabui-selection-section
          [selectedElementIds]="selectedElementIds()"
          [preview]="currentPreview()"
          (highlightRequested)="onHighlightSelection()"
          (clearRequested)="onClearSelection()"
          (selectAllRequested)="onSelectAll()"
          (deselectAllRequested)="onDeselectAll()"
          (elementToggled)="onElementToggled($event)"
          (addMoreToggled)="onAddMoreToggled($event)">
        </fabui-selection-section>

        <!-- Assembly Form (always visible in creation mode, button disabled until selection) -->
        <fabui-assembly-form
          [selectedCount]="selectedElementIds().length"
          [selectedElementIds]="selectedElementIds()"
          [loosePartToWpMap]="loosePartToWpMap"
          [workPackages]="allWorkPackages()"
          [allAssemblies]="allAssemblies()"
          [nextColor]="nextAssemblyColor()"
          [loading]="assemblyLoading()"
          [suggestedName]="currentPreview()?.suggestedName || ''"
          [editingAssembly]="editingAssembly()"
          (formSubmitted)="onFormSubmitted($event)"
          (cancelRequested)="onCancelCreate()">
        </fabui-assembly-form>
      } @else {
        <!-- Default state: "Create New Assembly" button always visible -->
        <div class="create-button-section">
          <modus-wc-button
            variant="filled"
            color="primary"
            size="md"
            [fullWidth]="true"
            (buttonClick)="onShowCreateForm()">
            <modus-wc-icon name="add" decorative size="sm"></modus-wc-icon>
            Create New Assembly
          </modus-wc-button>
        </div>
      }

      <!-- Assembly List (always visible) -->
      <fabui-assembly-list
        [assemblies]="allAssemblies()"
        [activeAssemblyId]="activeAssembly()?.id || null"
        [disabled]="showCreateForm()"
        (assemblyClicked)="onAssemblyClick($event)"
        (editRequested)="onAssemblyEdit($event)"
        (deleteRequested)="onAssemblyDelete($event)"
        (showAllRequested)="onShowAllAssemblies()"
        (colorizeAllRequested)="onColorizeAllAssemblies()">
      </fabui-assembly-list>
    </div>
  `,
  styleUrl: './assemblies-tab.component.scss'
})
export class AssembliesTabComponent implements OnInit {
  private assemblyFacade = inject(AssemblyFacade);
  private viewerIntegration = inject(ViewerIntegrationService);

  // Inputs (from parent model-panel component)
  readonly allAssemblies = input<IFabItem[]>([]);
  readonly activeAssembly = input<IFabItem | null>(null);
  readonly selectedElementIds = input<string[]>([]);
  readonly currentPreview = input<AssemblyPreview | null>(null);
  readonly assemblyLoading = input<boolean>(false);
  readonly allWorkPackages = input<IFabItem[]>([]);
  readonly colorByMode = input<string>('default');
  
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
  
  // UI state outputs (for persistence)
  readonly showCreateFormChanged = output<boolean>();
  readonly batchModeEnabledChanged = output<boolean>();

  // Local state
  readonly showCreateForm = signal(false);
  readonly isAddingMore = signal(false);
  readonly batchModeEnabled = signal(false);
  /** Tracks the assembly being edited (null = create mode) */
  readonly editingAssembly = signal<IFabItem | null>(null);
  /** Validation/creation error message to display to the user */
  readonly creationError = signal<string | null>(null);
  /** Warning when assembly parts span multiple work packages */
  readonly wpConflictWarning = signal<string | null>(null);
  
  // Track if UI state has been initialized from inputs
  private uiStateInitialized = false;

  /** Current snapshot of loose-part-element → WP mapping */
  private loosePartToWpMap: Record<string, string> = {};

  // Computed
  readonly usedAssemblyColors = computed(() => 
    this.allAssemblies()
      .map(a => a.assemblyColor)
      .filter((c): c is string => !!c)
  );

  readonly nextAssemblyColor = computed(() => 
    getNextAssemblyColor(this.usedAssemblyColors())
  );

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
    
    // Keep a live snapshot of loose-part → WP mapping
    this.assemblyFacade.loosePartToWorkPackageMap$
      .pipe(takeUntilDestroyed())
      .subscribe((map) => {
        this.loosePartToWpMap = map;
      });

    // Subscribe to creation success — stay in creation mode ("Create & Continue")
    this.assemblyFacade.createAssemblySuccess$
      .pipe(takeUntilDestroyed())
      .subscribe(({ result }) => {
        // Clear any previous error/warning on success
        this.creationError.set(null);
        this.wpConflictWarning.set(null);

        if (result.success && result.assembly) {
          // Hide the newly created assembly's elements so they can't be re-selected
          if (result.assembly.itemIds?.length) {
            this.viewerIntegration.addToCreationModeHiddenElements(result.assembly.itemIds);
          }

          // Auto-assign to WP if the assembly's parts were loose elements in a WP
          this.autoAssignToWorkPackage(result.assembly);

          // Clear selection in the 3D viewer and the facade state
          this.viewerIntegration.clearViewerSelection();
          this.assemblyFacade.clearSelectedElements();

          // Stay in creation mode — inline alert will reappear since selection is cleared
        }
      });

    // Subscribe to creation failure — show error to user
    this.assemblyFacade.createAssemblyFailure$
      .pipe(takeUntilDestroyed())
      .subscribe(({ error }) => {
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

  onSelectAll(): void {
    // This would need viewer integration to select all elements
    // For now, just highlight current selection
    this.onHighlightSelection();
  }

  onDeselectAll(): void {
    this.assemblyFacade.clearSelectedElements();
  }

  onElementToggled(event: { id: string; checked: boolean }): void {
    if (!event.checked) {
      this.assemblyFacade.removeFromSelection([event.id]);
    }
  }

  onAddMoreToggled(isAdding: boolean): void {
    this.isAddingMore.set(isAdding);
    // The viewer will continue to send selection events which the parent handles
  }

  // ============================================
  // FORM HANDLERS
  // ============================================

  onShowCreateForm(): void {
    this.editingAssembly.set(null); // ensure we're in create mode, not edit
    this.setShowCreateForm(true);
    this.generatePreview();

    // Enter creation mode: ghost already-assigned elements, filter selections
    this.viewerIntegration.enterAssemblyCreationMode(this.allAssemblies());
  }

  onCancelCreate(): void {
    this.editingAssembly.set(null);
    this.creationError.set(null);
    this.wpConflictWarning.set(null);
    this.setShowCreateForm(false);
    this.cancelRequested.emit();

    // Exit creation mode: restore the active color mode
    this.viewerIntegration.exitAssemblyCreationMode(
      this.colorByMode(),
      this.allAssemblies(),
      this.allWorkPackages()
    );
  }

  onFormSubmitted(formData: AssemblyFormData): void {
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

      // Exit edit mode and close the form
      this.editingAssembly.set(null);
      this.setShowCreateForm(false);

      // Exit creation mode: restore the active color mode
      this.viewerIntegration.exitAssemblyCreationMode(
        this.colorByMode(),
        this.allAssemblies(),
        this.allWorkPackages()
      );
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
    // Highlight the assembly elements in the 3D viewer when the card is clicked
    this.viewerIntegration.highlightAssembly(assembly);
    this.assemblyClicked.emit(assembly);
  }

  async onAssemblyEdit(assembly: IFabItem): Promise<void> {
    // 1. Set this assembly as active and track it for edit mode
    this.assemblyFacade.setActiveAssembly(assembly.id);
    this.editingAssembly.set(assembly);

    // 2. Enter creation mode but exclude this assembly so its elements
    //    stay visible and selectable instead of being ghosted out.
    const otherAssemblies = this.allAssemblies().filter(a => a.id !== assembly.id);
    await this.viewerIntegration.enterAssemblyCreationMode(otherAssemblies);

    // 3. Set the assembly's elements as the current selection — both in
    //    NgRx state and in the 3D viewer so they appear highlighted.
    if (assembly.itemIds?.length) {
      this.assemblyFacade.setSelectedElements(assembly.itemIds);
      await this.viewerIntegration.selectElementsInViewer(assembly.itemIds);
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

    console.log('[WP Auto-Assign] Assembly itemIds:', assembly.itemIds);
    console.log('[WP Auto-Assign] loosePartToWpMap keys:', Object.keys(this.loosePartToWpMap).length, this.loosePartToWpMap);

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

    console.log('[WP Auto-Assign] Matching WPs:', [...wpIds]);

    if (wpIds.size === 0) {
      // Parts weren't in any WP — nothing to do
      console.log('[WP Auto-Assign] No matching WPs found — skipping');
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

      // Find WP name for the info message
      const wp = this.allWorkPackages().find((w) => w.id === wpId);
      const wpName = wp?.name || wpId;
      this.wpConflictWarning.set(null);
      this.creationError.set(null);
      // Show a brief success note (reusing the info alert slot)
      console.log(`Assembly "${assembly.name}" auto-assigned to work package "${wpName}"`);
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
