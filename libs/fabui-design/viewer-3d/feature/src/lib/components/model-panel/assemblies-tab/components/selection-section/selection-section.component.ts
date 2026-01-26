import { Component, input, output, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButtonComponent, ModusWcCheckboxComponent, ModusWcBadgeComponent, ModusWcCollapseComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { AssemblyPreview } from '@hcworkspace/fabui-design/shared/data-access';

/**
 * Represents a selected element from the 3D viewer
 */
export interface SelectedElement {
  id: string;
  externalId: string;
  type?: string;
  name?: string;
  checked: boolean;
}

@Component({
  selector: 'fabui-selection-section',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcBadgeComponent, ModusWcCheckboxComponent, ModusWcCollapseComponent, ModusWcIconComponent],
  template: `
    <modus-wc-collapse
      [expanded]="isExpanded()"
      [bordered]="true"
      collapseId="selection-section"
      (expandedChange)="onCollapseExpandedChange($event)">
      <!-- Custom Header -->
      <div slot="header" class="selection-header-content">
        <div class="header-left">
          <modus-wc-icon name="hand" decorative size="sm" class="selection-icon"></modus-wc-icon>
          <span class="selection-title">Selection</span>
          @if (selectedCount() > 0) {
            <modus-wc-badge color="primary" size="sm">
              {{ selectedCount() }}
            </modus-wc-badge>
          }
        </div>
        <div class="header-actions" (click)="$event.stopPropagation()">
          @if (selectedCount() > 0) {
            <modus-wc-button
              variant="borderless"
              color="tertiary"
              size="sm"
              shape="square"
              title="Highlight selection in viewer"
              (buttonClick)="highlightRequested.emit()">
              <modus-wc-icon name="cursor" decorative size="sm"></modus-wc-icon>
            </modus-wc-button>
            <modus-wc-button
              variant="borderless"
              color="tertiary"
              size="sm"
              shape="square"
              title="Clear selection"
              (buttonClick)="clearRequested.emit()">
              <modus-wc-icon name="close" decorative size="sm"></modus-wc-icon>
            </modus-wc-button>
          }
        </div>
      </div>

      <!-- Content -->
      <div slot="content" class="selection-content">
          @if (selectedCount() === 0) {
            <div class="empty-selection">
              <modus-wc-icon name="cursor" decorative size="lg"></modus-wc-icon>
              <p>No elements selected</p>
              <span class="hint">Click elements in the 3D viewer to select them</span>
            </div>
          } @else {
            <!-- Preview Stats -->
            @if (preview()) {
              <div class="preview-stats">
                <div class="stat">
                  <span class="stat-value">{{ preview()?.elementCount }}</span>
                  <span class="stat-label">Parts</span>
                </div>
                @if (preview()?.estimatedWeight) {
                  <div class="stat">
                    <span class="stat-value">{{ formatWeight(preview()?.estimatedWeight) }}</span>
                    <span class="stat-label">Est. Weight</span>
                  </div>
                }
                @if (preview()?.dimensions) {
                  <div class="stat">
                    <span class="stat-value">{{ formatDimensions(preview()?.dimensions) }}</span>
                    <span class="stat-label">Size</span>
                  </div>
                }
              </div>
            }

            <!-- Element List -->
            <div class="element-list">
              <div class="list-header">
                <span class="list-title">Selected Elements</span>
                <div class="list-actions">
                  <modus-wc-button
                    variant="borderless"
                    color="primary"
                    size="sm"
                    (buttonClick)="selectAllRequested.emit()">
                    Select All
                  </modus-wc-button>
                  <modus-wc-button
                    variant="borderless"
                    color="secondary"
                    size="sm"
                    (buttonClick)="deselectAllRequested.emit()">
                    Deselect All
                  </modus-wc-button>
                </div>
              </div>
              <div class="element-items" [style.max-height]="elementListMaxHeight()" [attr.data-count]="selectedCount()">
                @for (element of elements(); track element.id) {
                  <div class="element-item" [class.checked]="element.checked">
                    <modus-wc-checkbox
                      [value]="element.checked"
                      (checkboxClick)="onElementToggle(element)">
                    </modus-wc-checkbox>
                    <div class="element-info">
                      <span class="element-id">{{ element.externalId || element.id }}</span>
                      @if (element.type) {
                        <span class="element-type">{{ element.type }}</span>
                      }
                    </div>
                  </div>
                }
              </div>
            </div>

            <!-- Add More Button -->
            <div class="add-more-section">
              <modus-wc-button
                variant="outlined"
                color="primary"
                size="sm"
                [class.active]="isAddingMore()"
                (buttonClick)="onAddMoreClick()">
                <modus-wc-icon [name]="isAddingMore() ? 'check' : 'add'" decorative size="sm"></modus-wc-icon>
                {{ isAddingMore() ? 'Click elements to add' : 'Add More Elements' }}
              </modus-wc-button>
              @if (isAddingMore()) {
                <modus-wc-button
                  variant="borderless"
                  color="secondary"
                  size="sm"
                  (buttonClick)="cancelAddMore()">
                  Done
                </modus-wc-button>
              }
            </div>
          }
        </div>
    </modus-wc-collapse>
  `,
  styleUrl: './selection-section.component.scss'
})
export class SelectionSectionComponent {
  // Inputs
  readonly selectedElementIds = input<string[]>([]);
  readonly preview = input<AssemblyPreview | null>(null);

  // Outputs
  readonly highlightRequested = output<void>();
  readonly clearRequested = output<void>();
  readonly selectAllRequested = output<void>();
  readonly deselectAllRequested = output<void>();
  readonly elementToggled = output<{ id: string; checked: boolean }>();
  readonly addMoreToggled = output<boolean>();

  // Local state
  readonly isExpanded = signal(true);
  readonly isAddingMore = signal(false);
  private elementCheckState = signal<Map<string, boolean>>(new Map());

  // Computed
  readonly selectedCount = computed(() => this.selectedElementIds().length);

  readonly elements = computed<SelectedElement[]>(() => {
    const ids = this.selectedElementIds();
    const checkState = this.elementCheckState();
    return ids.map(id => ({
      id,
      externalId: id,
      checked: checkState.get(id) ?? true,
    }));
  });

  // Dynamic max-height based on element count
  // Expands to show actual elements, max 4 visible
  readonly elementListMaxHeight = computed(() => {
    const count = this.selectedCount();
    if (count === 0) return '180px';
    
    // 4 elements visible at ~45px each = 180px max
    const heightPerElement = 45;
    const maxVisibleElements = 4;
    const calculatedHeight = count * heightPerElement;
    const maxHeight = maxVisibleElements * heightPerElement; // 180px
    
    // Expand with content but cap at 4 elements visible
    const finalHeight = Math.min(calculatedHeight, maxHeight);
    return `${finalHeight}px`;
  });

  constructor() {
    // Debug effect to see what's happening
    effect(() => {
      const count = this.selectedCount();
      const height = this.elementListMaxHeight();
      console.log(`Selection changed: ${count} elements, height: ${height}`);
    });
  }

  toggleExpand(): void {
    this.isExpanded.update(v => !v);
  }

  // Handle collapse expandedChange event
  onCollapseExpandedChange(event: CustomEvent<{ expanded: boolean }>): void {
    this.isExpanded.set(event.detail.expanded);
  }

  onElementToggle(element: SelectedElement): void {
    const newState = new Map(this.elementCheckState());
    newState.set(element.id, !element.checked);
    this.elementCheckState.set(newState);
    this.elementToggled.emit({ id: element.id, checked: !element.checked });
  }

  onAddMoreClick(): void {
    this.isAddingMore.set(true);
    this.addMoreToggled.emit(true);
  }

  cancelAddMore(): void {
    this.isAddingMore.set(false);
    this.addMoreToggled.emit(false);
  }

  formatWeight(weight: number | undefined): string {
    if (!weight) return '—';
    if (weight < 1) return `${(weight * 2.205).toFixed(1)} lb`;
    return `${weight.toFixed(1)} kg`;
  }

  formatDimensions(dimensions: { min: { x: number; y: number; z: number }; max: { x: number; y: number; z: number } } | undefined): string {
    if (!dimensions) return '—';
    const width = Math.abs(dimensions.max.x - dimensions.min.x);
    const height = Math.abs(dimensions.max.y - dimensions.min.y);
    const depth = Math.abs(dimensions.max.z - dimensions.min.z);
    
    // Convert to inches if small
    if (width < 1 && height < 1) {
      return `${(width * 12).toFixed(0)}" × ${(height * 12).toFixed(0)}"`;
    }
    return `${width.toFixed(1)}' × ${height.toFixed(1)}'`;
  }
}
