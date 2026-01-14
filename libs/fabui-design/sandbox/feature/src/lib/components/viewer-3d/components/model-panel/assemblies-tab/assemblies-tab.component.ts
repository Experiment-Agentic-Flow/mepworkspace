import { Component, input, output, signal, computed, inject, OnInit } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ModusWcButtonComponent, ModusWcBadgeComponent } from '@hcworkspace/fabui-design/ui-components';
import { 
  IFabItem, 
  AssemblyPreview, 
  DomainType, 
  AssemblyFacade,
  AssemblyCreateRequest,
  ViewerIntegrationService,
  getNextAssemblyColor
} from '@hcworkspace/fabui-design/shared/data-access';

// Child components
import { SelectionSectionComponent } from './components/selection-section/selection-section.component';
import { AssemblyFormComponent, AssemblyFormData } from './components/assembly-form/assembly-form.component';
import { AssemblyListComponent } from './components/assembly-list/assembly-list.component';
import { BatchModeComponent } from './components/batch-mode/batch-mode.component';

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
    SelectionSectionComponent,
    AssemblyFormComponent,
    AssemblyListComponent,
    BatchModeComponent
  ],
  template: `
    <div class="tab-content">
      <!-- Selection Section -->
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

      <!-- Assembly Form (visible when elements are selected and not in batch mode) -->
      @if (selectedElementIds().length > 0 && showCreateForm() && !batchModeEnabled()) {
        <fabui-assembly-form
          [selectedCount]="selectedElementIds().length"
          [workPackages]="allWorkPackages()"
          [nextColor]="nextAssemblyColor()"
          [loading]="assemblyLoading()"
          [suggestedName]="currentPreview()?.suggestedName || ''"
          (formSubmitted)="onFormSubmitted($event)"
          (cancelRequested)="onCancelCreate()">
        </fabui-assembly-form>
      }

      <!-- Batch Mode (visible when elements are selected) -->
      @if (selectedElementIds().length > 0) {
        <fabui-batch-mode
          [selectedElementIds]="selectedElementIds()"
          [usedColors]="usedAssemblyColors()"
          (batchModeToggled)="onBatchModeToggled($event)"
          (groupsCreated)="onBatchGroupsCreated($event)"
          (cancelRequested)="onCancelCreate()">
        </fabui-batch-mode>
      }

      <!-- Create Button (when no selection or form not showing and not in batch mode) -->
      @if (!showCreateForm() && !batchModeEnabled() && selectedElementIds().length > 0) {
        <div class="create-button-section">
          <modus-wc-button
            variant="fill"
            color="primary"
            size="md"
            (buttonClick)="onShowCreateForm()">
            <i class="modus-icons">add</i>
            Create Assembly
            <modus-wc-badge color="primary" size="small" style="margin-left: 8px;">
              {{ selectedElementIds().length }}
            </modus-wc-badge>
          </modus-wc-button>
        </div>
      }

      <!-- Assembly List -->
      <fabui-assembly-list
        [assemblies]="allAssemblies()"
        [activeAssemblyId]="activeAssembly()?.id || null"
        (assemblyClicked)="onAssemblyClick($event)"
        (highlightRequested)="onAssemblyHighlight($event)"
        (isolateRequested)="onAssemblyIsolate($event)"
        (colorToggleRequested)="onAssemblyColorToggle($event)"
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

  // Outputs (for parent model-panel component)
  readonly createRequested = output<AssemblyCreateRequest>();
  readonly cancelRequested = output<void>();
  readonly assemblyClicked = output<IFabItem>();
  readonly highlightRequested = output<IFabItem>();
  readonly isolateRequested = output<IFabItem>();
  readonly showAllRequested = output<void>();
  readonly deleteRequested = output<IFabItem>();

  // Local state
  readonly showCreateForm = signal(false);
  readonly isAddingMore = signal(false);
  readonly batchModeEnabled = signal(false);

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
    // Subscribe to creation success to reset form
    this.assemblyFacade.createAssemblySuccess$
      .pipe(takeUntilDestroyed())
      .subscribe(({ result }) => {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'assemblies-tab.component.ts:createAssemblySuccess$',message:'Create success received in tab',data:{success:result.success,assemblyId:result.assemblyId,assemblyName:result.assembly?.name},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H7-success-reception'})}).catch(()=>{});
        // #endregion
        if (result.success && result.assembly) {
          // Clear form
          this.showCreateForm.set(false);
          // Colorize the new assembly
          this.viewerIntegration.colorizeAssemblyElements(result.assembly);
        }
      });
  }

  ngOnInit(): void {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'assemblies-tab.component.ts:ngOnInit',message:'AssembliesTab initialized',data:{selectedElementIdsCount:this.selectedElementIds().length},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H4-assemblies-tab-input'})}).catch(()=>{});
    // #endregion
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
    this.showCreateForm.set(false);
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
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'assemblies-tab.component.ts:onShowCreateForm',message:'Show create form clicked',data:{selectedCount:this.selectedElementIds().length},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H6-form-visibility'})}).catch(()=>{});
    // #endregion
    this.showCreateForm.set(true);
    this.generatePreview();
  }

  onCancelCreate(): void {
    this.showCreateForm.set(false);
    this.cancelRequested.emit();
  }

  onFormSubmitted(formData: AssemblyFormData): void {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'assemblies-tab.component.ts:onFormSubmitted',message:'Form submitted',data:{formName:formData.name,formDomain:formData.domain,selectedCount:this.selectedElementIds().length},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H6-form-submission'})}).catch(()=>{});
    // #endregion
    const elementIds = this.selectedElementIds();
    if (elementIds.length === 0 || !formData.name) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'assemblies-tab.component.ts:onFormSubmitted',message:'Validation failed - early return',data:{elementCount:elementIds.length,hasName:!!formData.name},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H6-form-submission'})}).catch(()=>{});
      // #endregion
      return;
    }

    const request: AssemblyCreateRequest = {
      name: formData.name,
      elementIds,
      modelId: 'current-model', // TODO: Get actual model ID
      domain: formData.domain,
      workPackageId: formData.workPackageId || undefined,
      color: formData.color || this.nextAssemblyColor(),
    };

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'assemblies-tab.component.ts:onFormSubmitted',message:'Creating assembly via facade',data:{name:request.name,elementCount:request.elementIds.length,domain:request.domain},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H6-form-submission'})}).catch(()=>{});
    // #endregion
    this.createRequested.emit(request);
    this.assemblyFacade.createAssembly(request);
  }

  // ============================================
  // ASSEMBLY LIST HANDLERS
  // ============================================

  onAssemblyClick(assembly: IFabItem): void {
    this.assemblyFacade.setActiveAssembly(assembly.id);
    this.assemblyClicked.emit(assembly);
  }

  onAssemblyHighlight(assembly: IFabItem): void {
    this.assemblyFacade.highlightAssembly(assembly.id, assembly.assemblyColor);
    this.viewerIntegration.highlightAssembly(assembly);
    this.highlightRequested.emit(assembly);
  }

  onAssemblyIsolate(assembly: IFabItem): void {
    this.assemblyFacade.isolateAssembly(assembly.id);
    this.viewerIntegration.isolateAssembly(assembly);
    this.isolateRequested.emit(assembly);
  }

  onAssemblyColorToggle(assembly: IFabItem): void {
    // Toggle colorization for this assembly
    if (assembly.isColorized) {
      this.viewerIntegration.clearAssemblyColors(assembly);
    } else {
      this.viewerIntegration.colorizeAssemblyElements(assembly);
    }
  }

  onAssemblyDelete(assembly: IFabItem): void {
    if (confirm(`Delete assembly "${assembly.name}"?`)) {
      // Clear colors first
      this.viewerIntegration.clearAssemblyColors(assembly);
      this.assemblyFacade.deleteAssembly(assembly.id);
      this.deleteRequested.emit(assembly);
    }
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
    this.batchModeEnabled.set(enabled);
    if (enabled) {
      this.showCreateForm.set(false);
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
    this.batchModeEnabled.set(false);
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
