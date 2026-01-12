import { Component, input, output, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { ModusWcButton, ModusWcTextInput, ModusWcBadge } from '@trimble-oss/moduswebcomponents-angular';
import { IFabItem, AssemblyPreview, DomainType, AssemblyStatusType, getStatusColor } from '@hcworkspace/fabui-design/shared/data-access';

@Component({
  selector: 'fabui-assemblies-tab',
  standalone: true,
  imports: [CommonModule, DecimalPipe, ModusWcButton, ModusWcTextInput, ModusWcBadge],
  template: `
    <div class="tab-content">
      <div class="content-header">
        <h4>Assemblies</h4>
        <div class="content-actions">
          <modus-wc-button
            variant="outlined"
            color="primary"
            size="sm"
            [disabled]="selectedElementCount() === 0"
            (buttonClick)="createRequested.emit()">
            <i class="modus-icons">add</i>
            <span>Create</span>
            @if (selectedElementCount() > 0) {
              <modus-wc-badge color="primary" size="small" style="margin-left: 4px;">
                {{ selectedElementCount() }}
              </modus-wc-badge>
            }
          </modus-wc-button>
        </div>
      </div>
      
      <div class="assembly-list">
        <!-- Create Form -->
        @if (showCreateForm()) {
          <div class="assembly-create-form">
            @if (selectedElementCount() === 0) {
              <div class="empty-state-compact">
                <i class="modus-icons">touch_app</i>
                <p>No elements selected</p>
                <span class="hint">Select elements in the 3D viewer to create an assembly</span>
              </div>
            } @else {
              <!-- Selection info -->
              <div class="selection-info">
                <i class="modus-icons">check_circle</i>
                <span>{{ selectedElementCount() }} elements selected</span>
              </div>

              <!-- Preview section -->
              @if (currentPreview()) {
                <div class="preview-section">
                  <h5>Preview</h5>
                  <div class="preview-stats">
                    <div class="stat">
                      <span class="stat-label">Parts</span>
                      <span class="stat-value">{{ currentPreview()?.elementCount }}</span>
                    </div>
                    @if (currentPreview()?.estimatedWeight) {
                      <div class="stat">
                        <span class="stat-label">Est. Weight</span>
                        <span class="stat-value">{{ currentPreview()?.estimatedWeight | number:'1.1-1' }} kg</span>
                      </div>
                    }
                    @if (currentPreview()?.dimensions) {
                      <div class="stat">
                        <span class="stat-label">Dimensions</span>
                        <span class="stat-value">
                          {{ formatDimension(currentPreview()!.dimensions.max.x - currentPreview()!.dimensions.min.x) }} × 
                          {{ formatDimension(currentPreview()!.dimensions.max.y - currentPreview()!.dimensions.min.y) }}
                        </span>
                      </div>
                    }
                  </div>
                </div>
              }

              <!-- Form -->
              <div class="create-form">
                <!-- Assembly Name -->
                <div class="form-group">
                  <label for="assembly-name">Assembly Name</label>
                  <modus-wc-text-input
                    id="assembly-name"
                    [value]="assemblyName()"
                    placeholder="Enter assembly name"
                    (valueChange)="assemblyNameChanged.emit($event)">
                  </modus-wc-text-input>
                </div>

                <!-- Domain -->
                <div class="form-group">
                  <label>Domain</label>
                  <div class="domain-buttons">
                    @for (option of domainOptions(); track option.value) {
                      <modus-wc-button
                        variant="outlined"
                        [color]="selectedDomain() === option.value ? 'primary' : 'tertiary'"
                        size="sm"
                        (buttonClick)="domainSelected.emit(option.value)">
                        {{ option.label }}
                      </modus-wc-button>
                    }
                  </div>
                </div>
              </div>

              <!-- Action buttons -->
              <div class="form-actions">
                <modus-wc-button 
                  variant="outlined" 
                  color="secondary"
                  size="sm"
                  (buttonClick)="cancelRequested.emit()">
                  Cancel
                </modus-wc-button>
                <modus-wc-button 
                  variant="fill" 
                  color="primary"
                  size="sm"
                  [disabled]="!assemblyName() || assemblyLoading()"
                  (buttonClick)="createRequested.emit()">
                  @if (assemblyLoading()) {
                    Creating...
                  } @else {
                    Create Assembly
                  }
                </modus-wc-button>
              </div>
            }
          </div>
        }
        
        <!-- Assembly List -->
        @if (!showCreateForm()) {
          @if (allAssemblies().length === 0) {
            <div class="empty-state">
              <i class="modus-icons">inventory_2</i>
              <p>No assemblies created</p>
              <span class="hint">Select components and create an assembly</span>
            </div>
          } @else {
            <!-- Show All Button -->
            <div class="list-actions">
              <modus-wc-button 
                variant="outlined" 
                color="secondary" 
                size="sm"
                (buttonClick)="showAllRequested.emit()">
                <i class="modus-icons" style="margin-right: 4px">visibility</i>
                Show All
              </modus-wc-button>
            </div>

            <!-- Assembly List -->
            <div class="assembly-items">
              @for (assembly of allAssemblies(); track assembly.id) {
                <div 
                  class="assembly-item"
                  [class.active]="activeAssembly()?.id === assembly.id"
                  (click)="assemblyClicked.emit(assembly)">
                  
                  <!-- Color indicator -->
                  <div 
                    class="color-indicator"
                    [style.background-color]="assembly.assemblyColor || '#6a6e79'">
                  </div>

                  <!-- Assembly info -->
                  <div class="assembly-info">
                    <div class="assembly-name">{{ assembly.name }}</div>
                    <div class="assembly-meta">
                      <span class="part-count">{{ assembly.itemIds?.length || 0 }} parts</span>
                      <modus-wc-badge 
                        [color]="getAssemblyStatusBadgeColor(assembly)" 
                        size="small">
                        {{ getAssemblyStatusLabel(assembly) }}
                      </modus-wc-badge>
                    </div>
                  </div>

                  <!-- Quick actions -->
                  <div class="assembly-actions">
                    <modus-wc-button
                      variant="icon"
                      color="tertiary"
                      size="sm"
                      attr.title="Highlight assembly"
                      (buttonClick)="highlightRequested.emit(assembly); $event.stopPropagation()">
                      <i class="modus-icons">highlight</i>
                    </modus-wc-button>
                    <modus-wc-button
                      variant="icon"
                      color="tertiary"
                      size="sm"
                      attr.title="Isolate assembly"
                      (buttonClick)="isolateRequested.emit(assembly); $event.stopPropagation()">
                      <i class="modus-icons">filter_center_focus</i>
                    </modus-wc-button>
                  </div>
                </div>
              }
            </div>
          }
        }
      </div>
    </div>
  `,
  styleUrl: '../model-panel.component.scss'
})
export class AssembliesTabComponent {
  // Inputs
  readonly allAssemblies = input<IFabItem[]>([]);
  readonly activeAssembly = input<IFabItem | null>(null);
  readonly selectedElementCount = input<number>(0);
  readonly currentPreview = input<AssemblyPreview | null>(null);
  readonly assemblyName = input<string>('');
  readonly selectedDomain = input<DomainType>(DomainType.Pipe);
  readonly showCreateForm = input<boolean>(false);
  readonly assemblyLoading = input<boolean>(false);
  readonly domainOptions = input<Array<{ value: DomainType; label: string }>>([]);
  
  // Outputs
  readonly createRequested = output<void>();
  readonly cancelRequested = output<void>();
  readonly assemblyNameChanged = output<string>();
  readonly domainSelected = output<DomainType>();
  readonly assemblyClicked = output<IFabItem>();
  readonly highlightRequested = output<IFabItem>();
  readonly isolateRequested = output<IFabItem>();
  readonly showAllRequested = output<void>();
  
  // Helper methods
  getAssemblyStatusBadgeColor(assembly: IFabItem): string {
    const status = assembly.fabDataAssembly?.assemblyStatus;
    if (!status) return 'tertiary';
    
    switch (status) {
      case AssemblyStatusType.None:
        return 'tertiary';
      case AssemblyStatusType.ReadyForFabrication:
        return 'warning';
      case AssemblyStatusType.InFabrication:
        return 'primary';
      case AssemblyStatusType.Fabricated:
        return 'success';
      case AssemblyStatusType.Shipped:
        return 'success';
      case AssemblyStatusType.Installed:
        return 'success';
      case AssemblyStatusType.Mixed:
        return 'secondary';
      default:
        return 'tertiary';
    }
  }
  
  getAssemblyStatusLabel(assembly: IFabItem): string {
    return assembly.fabDataAssembly?.assemblyStatus || 'None';
  }
  
  formatDimension(value: number): string {
    if (value < 1) {
      return `${Math.round(value * 12)}"`;
    }
    return `${value.toFixed(2)}'`;
  }
}
