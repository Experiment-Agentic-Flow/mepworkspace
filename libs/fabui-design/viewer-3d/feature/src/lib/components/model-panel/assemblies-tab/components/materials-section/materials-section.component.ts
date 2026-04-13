import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcBadgeComponent,
  ModusWcButtonComponent,
  ModusWcChipComponent,
  ModusWcCollapseComponent,
  ModusWcIconComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  AssemblyPreview,
  CORSA_ALL_MATERIAL_ENTRIES,
  CORSA_HANGER_ENTRY,
  DomainType,
  MaterialMappingService,
  PartType,
  type CorsaMaterialEntry,
} from '@hcworkspace/fabui-design/shared/data-access';

@Component({
  selector: 'fabui-materials-section',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcBadgeComponent,
    ModusWcButtonComponent,
    ModusWcChipComponent,
    ModusWcCollapseComponent,
    ModusWcIconComponent,
  ],
  templateUrl: './materials-section.component.html',
  styleUrl: './materials-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MaterialsSectionComponent {
  private readonly materialMapping = inject(MaterialMappingService);

  readonly selectedElementIds = input<string[]>([]);
  readonly preview = input<AssemblyPreview | null>(null);

  /** Current Corsa material abbreviations for this assembly (detected + user overrides). */
  readonly materialsChanged = output<string[]>();

  readonly isExpanded = signal(true);

  private readonly userAddedMaterials = signal<string[]>([]);
  private readonly removedMaterials = signal<ReadonlySet<string>>(new Set());
  readonly showAddPicker = signal(false);

  readonly selectedCount = computed(() => this.selectedElementIds().length);

  /** Deduped Corsa catalog (duct + pipe + hanger), one row per abbreviation. */
  readonly fullCatalog = computed<CorsaMaterialEntry[]>(() => buildFullCatalog());

  readonly elements = computed(() => {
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

      const domain = part?.domain ?? DomainType.None;
      const partType = (part?.partType ?? 'other') as PartType;

      const corsaMaterial = this.materialMapping.mapToCorsaAbbreviation(rawMaterial, domain, partType);

      return { id, corsaMaterial };
    });
  });

  readonly detectedMaterials = computed(() => {
    const abbrevs = new Set<string>();
    for (const el of this.elements()) {
      if (el.corsaMaterial) {
        abbrevs.add(el.corsaMaterial);
      }
    }
    return sortAbbrevs([...abbrevs]);
  });

  readonly activeMaterials = computed(() => {
    const detected = this.detectedMaterials();
    const removed = this.removedMaterials();
    const userAdded = this.userAddedMaterials();

    const result = new Set<string>();
    for (const d of detected) {
      if (!removed.has(d)) {
        result.add(d);
      }
    }
    for (const u of userAdded) {
      if (!removed.has(u)) {
        result.add(u);
      }
    }
    return sortAbbrevs([...result]);
  });

  readonly availableToAdd = computed(() => {
    const active = new Set(this.activeMaterials());
    return this.fullCatalog().filter((e) => !active.has(e.corsaAbbreviation));
  });

  constructor() {
    effect(
      () => {
        if (this.selectedElementIds().length === 0) {
          this.userAddedMaterials.set([]);
          this.removedMaterials.set(new Set());
          this.showAddPicker.set(false);
        }
      },
      { allowSignalWrites: true }
    );

    effect(
      () => {
        if (this.showAddPicker() && this.availableToAdd().length === 0) {
          this.showAddPicker.set(false);
        }
      },
      { allowSignalWrites: true }
    );

    effect(() => {
      this.materialsChanged.emit([...this.activeMaterials()]);
    });
  }

  onCollapseExpandedChange(event: CustomEvent<{ expanded: boolean }>): void {
    this.isExpanded.set(event.detail.expanded);
  }

  toggleAddPicker(): void {
    this.showAddPicker.update((v) => !v);
  }

  onRemoveAbbreviation(abbrev: string): void {
    this.removedMaterials.update((prev) => {
      const next = new Set(prev);
      next.add(abbrev);
      return next;
    });
    this.userAddedMaterials.update((arr) => arr.filter((a) => a !== abbrev));
  }

  onAddFromCatalog(entry: CorsaMaterialEntry): void {
    const abbr = entry.corsaAbbreviation;
    this.removedMaterials.update((prev) => {
      if (!prev.has(abbr)) {
        return prev;
      }
      const next = new Set(prev);
      next.delete(abbr);
      return next;
    });
    if (!this.detectedMaterials().includes(abbr)) {
      this.userAddedMaterials.update((arr) => (arr.includes(abbr) ? arr : [...arr, abbr]));
    }
  }
}

function buildFullCatalog(): CorsaMaterialEntry[] {
  const map = new Map<string, CorsaMaterialEntry>();
  for (const e of CORSA_ALL_MATERIAL_ENTRIES) {
    if (!map.has(e.corsaAbbreviation)) {
      map.set(e.corsaAbbreviation, e);
    }
  }
  map.set(CORSA_HANGER_ENTRY.corsaAbbreviation, CORSA_HANGER_ENTRY);
  return sortEntriesByAbbreviation([...map.values()]);
}

function sortAbbrevs(list: string[]): string[] {
  return [...list].sort((a, b) => a.localeCompare(b));
}

function sortEntriesByAbbreviation(entries: CorsaMaterialEntry[]): CorsaMaterialEntry[] {
  return [...entries].sort((a, b) => a.corsaAbbreviation.localeCompare(b.corsaAbbreviation));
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
