import { ChangeDetectionStrategy, Component, input, output, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcBadgeComponent,
  ModusWcCollapseComponent,
  ModusWcIconComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  AssemblyPreview,
  DomainType,
  MaterialMappingService,
  PartType,
} from '@hcworkspace/fabui-design/shared/data-access';

/**
 * Represents a selected element from the 3D viewer
 */
export interface SelectedElement {
  id: string;
  externalId: string;
  /** Human-readable part category */
  partTypeLabel: string;
  domain: DomainType;
  /** Raw description / product text when available */
  description?: string;
  /** Raw material from model */
  rawMaterial?: string;
  /** Corsa abbreviation when mapping succeeds */
  corsaMaterial?: string | null;
  /** Single-part length text when available */
  lengthLabel?: string;
}

@Component({
  selector: 'fabui-selection-section',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcBadgeComponent,
    ModusWcCollapseComponent,
    ModusWcIconComponent,
  ],
  templateUrl: './selection-section.component.html',
  styleUrl: './selection-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectionSectionComponent {
  private readonly materialMapping = inject(MaterialMappingService);

  // Inputs
  readonly selectedElementIds = input<string[]>([]);
  readonly preview = input<AssemblyPreview | null>(null);

  // Outputs
  readonly highlightRequested = output<void>();
  readonly clearRequested = output<void>();
  readonly elementRemoved = output<string>();
  readonly clearAllRequested = output<void>();

  // Local state
  readonly isExpanded = signal(true);

  // Computed
  readonly selectedCount = computed(() => this.selectedElementIds().length);

  readonly elements = computed<SelectedElement[]>(() => {
    const ids = this.selectedElementIds();
    const prev = this.preview();
    const parts = prev?.parts ?? [];

    return ids.map((id) => {
      const part = parts.find((p) => p.id === id || p.externalId === id);
      const props = part?.properties as Record<string, unknown> | undefined;

      const rawMaterial = readStringProp(props, [
        'material',
        'Material',
        'Mat',
        'Structural Material',
        'structuralMaterial',
      ]);
      const description = readStringProp(props, [
        'description',
        'Description',
        'Product Description',
        'productDescription',
        'name',
        'Name',
      ]);
      const lengthLabel = formatPartLength(props);

      const domain = part?.domain ?? DomainType.None;
      const partType = (part?.partType ?? 'other') as PartType;

      const corsaMaterial = this.materialMapping.mapToCorsaAbbreviation(rawMaterial, domain, partType);

      return {
        id,
        externalId: part?.externalId ?? id,
        partTypeLabel: formatPartTypeLabel(partType),
        domain,
        description,
        rawMaterial,
        corsaMaterial,
        lengthLabel,
      };
    });
  });

  // Dynamic max-height — two lines per row
  readonly elementListMaxHeight = computed(() => {
    const count = this.selectedCount();
    if (count === 0) return '180px';

    const heightPerElement = 76;
    const maxVisibleElements = 4;
    const calculatedHeight = count * heightPerElement;
    const maxHeight = maxVisibleElements * heightPerElement;
    return `${Math.min(calculatedHeight, maxHeight)}px`;
  });

  toggleExpand(): void {
    this.isExpanded.update((v) => !v);
  }

  onCollapseExpandedChange(event: CustomEvent<{ expanded: boolean }>): void {
    this.isExpanded.set(event.detail.expanded);
  }

  onRemoveElement(element: SelectedElement): void {
    this.elementRemoved.emit(element.id);
  }

  onClearAll(): void {
    this.clearAllRequested.emit();
  }

  shortId(id: string): string {
    return shortElementId(id);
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

    if (width < 1 && height < 1) {
      return `${(width * 12).toFixed(0)}" × ${(height * 12).toFixed(0)}" × ${(depth * 12).toFixed(0)}"`;
    }
    return `${width.toFixed(2)} m × ${height.toFixed(2)} m × ${depth.toFixed(2)} m`;
  }
}

function readStringProp(props: Record<string, unknown> | undefined, keys: string[]): string | undefined {
  if (!props) return undefined;
  for (const k of keys) {
    const v = props[k];
    if (typeof v === 'string' && v.trim()) {
      return v.trim();
    }
  }
  return undefined;
}

function formatPartLength(props: Record<string, unknown> | undefined): string | undefined {
  if (!props) return undefined;
  const len =
    readStringProp(props, ['Length', 'length', 'L', 'Cut Length', 'cutLength']) ??
    (typeof props['length'] === 'number' ? String(props['length']) : undefined);
  return len;
}

function formatPartTypeLabel(partType: PartType): string {
  if (partType === 'other') return 'Part';
  if (partType === 'hanger') return 'Hanger';
  // e.g. channelcabletrayelbow → human-ish label
  const withSpaces = partType.replace(/([a-z])([A-Z])/g, '$1 $2');
  return withSpaces.charAt(0).toUpperCase() + withSpaces.slice(1);
}

/**
 * Returns a short display ID from a full viewer element ID.
 * "vTCSBht6P4s.trb-600" → "#600"
 * Falls back to the last 8 chars if no trailing number is found.
 */
export function shortElementId(id: string): string {
  const match = id.match(/-(\d+)$/);
  if (match) return `#${match[1]}`;
  return id.length > 10 ? `…${id.slice(-8)}` : id;
}
