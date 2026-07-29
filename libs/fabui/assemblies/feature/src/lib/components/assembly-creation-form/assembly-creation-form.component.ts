import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, filter, map, of, Subject } from 'rxjs';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import {
  ModusWcBadge,
  ModusWcButton,
  ModusWcChip,
  ModusWcCollapse,
  ModusWcIcon,
} from '@trimble-oss/moduswebcomponents-angular';
import {
  FabuiModusWCAutocomplete,
  FabuiModusWcNumber,
  FabuiModusWcSelect,
  FabuiModusWcText,
  type ISelectOption,
  type AutocompleteAssociation,
  type SearchAutocompleteItemsFn,
} from '@hcworkspace/fabui/shared/common/ui';
import { featureScopeFactory } from '../../transloco.scope';
import { WorkPackagesService } from '@hcworkspace/fabui/work-packages/data-access';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { type AssemblyStatus } from '@hcworkspace/fabui/assemblies/models';

export interface IAssembly {
  prefix: string;
  number: number;
  status: AssemblyStatus;
}

export interface IAssemblyCreationDefaults {
  prefix: string;
  nextNumber: number;
}

export interface ICreateAssemblyRequest {
  projectId: string;
  prefix: string;
  number?: number;
  partIds: string[];
  color: string;
  status?: AssemblyStatus;
  domain?: string;
  source?: string;
  workPackageId?: string;
}

export interface IPatchAssemblyRequest {
  operations: Array<{
    op: 'add' | 'remove' | 'replace' | 'move' | 'copy' | 'test';
    path: string;
    value?: unknown;
    from?: string;
  }>;
}

interface IAssemblyPartBounds {
  min: { x: number; y: number; z: number };
  max: { x: number; y: number; z: number };
}

interface IAssemblySelectedPart {
  modelId: string;
  guid: string;
  partId: string | null;
  title: string;
  partTypeLabel: string;
  partIdLabel: string;
  rawMaterial: string | null;
  sizeLabel: string | null;
  lengthLabel: string | null;
  weightKg: number | null;
  bounds: IAssemblyPartBounds | null;
}

const ASSEMBLY_COLORS: string[] = [
  '#E63946',
  '#2196F3',
  '#2ECC71',
  '#F39C12',
  '#9B59B6',
  '#00BCD4',
  '#E84393',
  '#1ABC9C',
  '#E67E22',
  '#3F51B5',
  '#27AE60',
  '#D63031',
  '#6C5CE7',
  '#FDCB6E',
  '#E17055',
  '#00B894',
  '#6AB04C',
  '#EB4D4B',
  '#4834D4',
  '#F9CA24',
  '#30336B',
  '#6D214F',
  '#1289A7',
  '#B53471',
  '#0984E3',
  '#A3CB38',
  '#6F1E51',
  '#00CEC9',
  '#D35400',
  '#2C3E8C',
];

/** Deduplicated Corsa material abbreviations from the standard catalog (duct + pipe + hangers). */
const CORSA_CATALOG_ABBREVIATIONS: readonly string[] = [
  'Aluminum',
  'Black',
  'Carbon',
  'Cast',
  'Copper',
  'Copper (ACR)',
  'Ductile',
  'Galvanized',
  'Hanger',
  'PEX',
  'PVC',
  'PVS',
  'Stainless',
];

@Component({
  selector: 'fabui-assembly-creation-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslocoModule,
    FabuiModusWCAutocomplete,
    FabuiModusWcNumber,
    FabuiModusWcSelect,
    FabuiModusWcText,
    ModusWcBadge,
    ModusWcButton,
    ModusWcChip,
    ModusWcCollapse,
    ModusWcIcon,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './assembly-creation-form.component.html',
  styleUrls: ['./assembly-creation-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssemblyCreationFormComponent {
  private static readonly projectColorIndices = new Map<string, number>();

  private readonly workPackagesService = inject(WorkPackagesService);
  private readonly pickListFacade = inject(PickListFacade);
  private readonly picklists = toSignal(this.pickListFacade.picklist$, { initialValue: [] });

  readonly mode: InputSignal<'create' | 'edit'> = input<'create' | 'edit'>('create');
  readonly projectId: InputSignal<string> = input<string>('');
  readonly existingAssembly: InputSignal<IAssembly | null> = input<IAssembly | null>(null);
  readonly creationDefaults: InputSignal<IAssemblyCreationDefaults | null> = input<IAssemblyCreationDefaults | null>(
    null
  );
  readonly selectedCount: InputSignal<number> = input<number>(0);
  readonly selectedParts: InputSignal<IAssemblySelectedPart[]> = input<IAssemblySelectedPart[]>([]);
  readonly selectionLoading: InputSignal<boolean> = input<boolean>(false);

  readonly submitted: OutputEmitterRef<ICreateAssemblyRequest | IPatchAssemblyRequest> = output<
    ICreateAssemblyRequest | IPatchAssemblyRequest
  >();
  readonly cancelled: OutputEmitterRef<void> = output<void>();
  readonly prefixChanged: OutputEmitterRef<string> = output<string>();
  readonly selectedPartRemoved: OutputEmitterRef<{ modelId: string; guid: string }> = output<{
    modelId: string;
    guid: string;
  }>();

  readonly prefix = signal('');
  readonly number = signal(0);
  readonly status = signal<string>('none');
  readonly selectedWorkPackage = signal<AutocompleteAssociation | null>(null);
  readonly selectionExpanded = signal(true);
  readonly materialsExpanded = signal(true);
  readonly removedMaterials = signal<ReadonlySet<string>>(new Set());
  readonly userAddedMaterials = signal<string[]>([]);
  readonly showAddPicker = signal<boolean>(false);

  readonly isEditMode = computed(() => this.mode() === 'edit');
  readonly effectiveSelectedCount = computed(() => this.selectedParts().length || this.selectedCount());
  readonly statusOptions = computed<ISelectOption[]>(() => {
    const list = this.picklists().find((p) => p.name === 'assemblyStatus');
    return (list?.items ?? []).map((item) => ({ label: item.label ?? '', value: item.value ?? '' }));
  });

  readonly paddedNumber = computed(() => String(this.number()).padStart(3, '0'));
  readonly fullNamePreview = computed(() => `${this.prefix()}-${this.paddedNumber()}`);
  readonly canCreate = computed(
    () => this.effectiveSelectedCount() > 0 && this.prefix().length > 0 && this.number() > 0
  );
  readonly isPrefixValid = computed(
    () => this.prefix().length > 0 && this.prefix().length <= 10 && !this.prefix().includes('-')
  );
  readonly canSubmit = computed(() => this.canCreate() && this.isPrefixValid());
  readonly selectedMaterials = computed<string[]>(() => {
    const removed = this.removedMaterials();
    const seen = new Set<string>();

    for (const part of this.selectedParts()) {
      if (!part.rawMaterial || removed.has(part.rawMaterial)) continue;
      seen.add(part.rawMaterial);
    }
    for (const m of this.userAddedMaterials()) {
      if (!removed.has(m)) seen.add(m);
    }

    return [...seen].sort((a, b) => a.localeCompare(b));
  });
  readonly availableToAdd = computed<string[]>(() => {
    const active = new Set(this.selectedMaterials());
    return CORSA_CATALOG_ABBREVIATIONS.filter((abbr) => !active.has(abbr));
  });
  readonly workPackageSearchFn = computed<SearchAutocompleteItemsFn>(() => {
    const projectId = this.projectId();
    if (!projectId) {
      return () => of([]);
    }
    return (nameFilter?: string) =>
      this.workPackagesService
        .getWorkPackagesByProject(projectId, { pagination: { pageIndex: 0, pageSize: 200 } })
        .pipe(
          map((response) => {
            const wps = response.data ?? [];
            const filter = nameFilter?.trim().toLowerCase();
            return (filter ? wps.filter((wp) => wp.name.toLowerCase().includes(filter)) : wps).map((wp) => ({
              id: wp.id,
              name: wp.name,
            }));
          })
        );
  });
  readonly selectedWeightLabel = computed(() => {
    const total = this.selectedParts().reduce((sum, part) => sum + (part.weightKg ?? 0), 0);
    if (total <= 0) {
      return '—';
    }

    return `${total.toFixed(1)} kg`;
  });
  readonly selectedSizeLabel = computed(() => {
    const bounds = this.selectedParts()
      .map((part) => part.bounds)
      .filter((item): item is IAssemblyPartBounds => item !== null);

    if (bounds.length === 0) {
      return '—';
    }

    const merged = bounds.reduce((left, right) => this.mergeBounds(left, right));
    const width = Math.abs(merged.max.x - merged.min.x);
    const height = Math.abs(merged.max.y - merged.min.y);
    const depth = Math.abs(merged.max.z - merged.min.z);

    return `${width.toFixed(2)} m x ${height.toFixed(2)} m x ${depth.toFixed(2)} m`;
  });

  private readonly prefixInputChanges$ = new Subject<string>();

  constructor() {
    this.pickListFacade.getPickList(['assemblyStatus']);

    this.prefixInputChanges$
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        filter(() => this.mode() === 'create'),
        takeUntilDestroyed()
      )
      .subscribe((value) => this.prefixChanged.emit(value));

    effect(() => {
      if (this.mode() !== 'create') {
        return;
      }
      const defaults = this.creationDefaults();
      if (!defaults) {
        this.prefix.set('');
        this.number.set(0);
        this.status.set('none');
        return;
      }
      this.prefix.set(defaults.prefix ?? '');
      this.number.set(defaults.nextNumber ?? 0);
      this.status.set('none');
    });

    effect(() => {
      if (this.mode() !== 'edit') {
        return;
      }
      const assembly = this.existingAssembly();
      if (!assembly) {
        this.prefix.set('');
        this.number.set(0);
        this.status.set('none');
        return;
      }
      this.prefix.set(assembly.prefix ?? '');
      this.number.set(assembly.number ?? 0);
      this.status.set(assembly.status ?? 'none');
    });

    effect(() => {
      if (this.selectedParts().length === 0) {
        this.removedMaterials.set(new Set());
        this.userAddedMaterials.set([]);
        this.showAddPicker.set(false);
      }
    });

    effect(() => {
      if (this.showAddPicker() && this.availableToAdd().length === 0) {
        this.showAddPicker.set(false);
      }
    });
  }

  onPrefixInputChange(value: string): void {
    this.prefix.set(value);
    if (this.mode() === 'create') {
      this.prefixInputChanges$.next(value);
    }
  }

  onNumberValueChange(value: string): void {
    const parsed = parseInt(value, 10);
    this.number.set(!isNaN(parsed) && parsed > 0 ? parsed : 0);
  }

  onNumberKeyDown(event: KeyboardEvent): void {
    const navigationKeys = [
      'Backspace',
      'Delete',
      'Tab',
      'Escape',
      'Enter',
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
      'Home',
      'End',
    ];
    const isDigit = /^\d$/.test(event.key);
    const isModifierCombo = event.ctrlKey || event.metaKey;
    if (!isDigit && !navigationKeys.includes(event.key) && !isModifierCombo) {
      event.preventDefault();
    }
  }

  onStatusValueChange(value: string): void {
    this.status.set(value);
  }

  toggleSelection(): void {
    this.selectionExpanded.update((v) => !v);
  }

  toggleMaterials(): void {
    this.materialsExpanded.update((v) => !v);
  }

  onMaterialRemoved(name: string): void {
    this.removedMaterials.update((prev) => {
      const next = new Set(prev);
      next.add(name);
      return next;
    });
  }

  toggleAddPicker(): void {
    this.showAddPicker.update((v) => !v);
  }

  onAddFromCatalog(abbr: string): void {
    this.removedMaterials.update((prev) => {
      if (!prev.has(abbr)) return prev;
      const next = new Set(prev);
      next.delete(abbr);
      return next;
    });
    this.userAddedMaterials.update((arr) => (arr.includes(abbr) ? arr : [...arr, abbr]));
  }

  onCancel(): void {
    this.cancelled.emit();
  }

  onSubmit(): void {
    if (!this.canSubmit()) {
      return;
    }

    if (this.mode() === 'create') {
      this.submitted.emit({
        projectId: this.projectId(),
        prefix: this.prefix(),
        number: this.number(),
        partIds: this.selectedParts().map((part) => part.partId ?? part.guid),
        color: this.getNextAssemblyColor(),
        status: this.status() as AssemblyStatus,
        workPackageId: this.selectedWorkPackage()?.id || undefined,
      });
      return;
    }

    this.submitted.emit({
      operations: [
        {
          op: 'replace',
          path: '/status',
          value: this.status(),
        },
      ],
    });
  }

  onRemoveSelectedPart(part: IAssemblySelectedPart): void {
    this.selectedPartRemoved.emit({ modelId: part.modelId, guid: part.guid });
  }

  private getNextAssemblyColor(): string {
    const key = this.projectId() || '__default__';
    const existingIndex = AssemblyCreationFormComponent.projectColorIndices.get(key);
    const seedIndex = this.number() > 0 ? this.number() - 1 : 0;
    const colorIndex = existingIndex ?? seedIndex % ASSEMBLY_COLORS.length;
    AssemblyCreationFormComponent.projectColorIndices.set(key, (colorIndex + 1) % ASSEMBLY_COLORS.length);
    return ASSEMBLY_COLORS[colorIndex];
  }

  private mergeBounds(left: IAssemblyPartBounds, right: IAssemblyPartBounds): IAssemblyPartBounds {
    return {
      min: {
        x: Math.min(left.min.x, right.min.x),
        y: Math.min(left.min.y, right.min.y),
        z: Math.min(left.min.z, right.min.z),
      },
      max: {
        x: Math.max(left.max.x, right.max.x),
        y: Math.max(left.max.y, right.max.y),
        z: Math.max(left.max.z, right.max.z),
      },
    };
  }
}
