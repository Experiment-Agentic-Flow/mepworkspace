import { ChangeDetectionStrategy, Component, input, output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcCheckboxComponent,
  ModusWcBadgeComponent,
  ModusWcCollapseComponent,
  ModusWcIconComponent,
} from '@hcworkspace/fabui-design/ui-components';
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
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcBadgeComponent,
    ModusWcCheckboxComponent,
    ModusWcCollapseComponent,
    ModusWcIconComponent,
  ],
  templateUrl: './selection-section.component.html',
  styleUrl: './selection-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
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
  readonly isExpanded = signal(false);
  readonly isAddingMore = signal(false);
  private elementCheckState = signal<Map<string, boolean>>(new Map());

  // Computed
  readonly selectedCount = computed(() => this.selectedElementIds().length);

  readonly elements = computed<SelectedElement[]>(() => {
    const ids = this.selectedElementIds();
    const checkState = this.elementCheckState();
    return ids.map((id) => ({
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

  constructor() {}

  toggleExpand(): void {
    this.isExpanded.update((v) => !v);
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

  formatDimensions(
    dimensions: { min: { x: number; y: number; z: number }; max: { x: number; y: number; z: number } } | undefined
  ): string {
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
