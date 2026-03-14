/**
 * Assembly Panel Component
 *
 * A floating panel for assembly creation and management in the 3D viewer.
 * Integrates with the AssemblyFacade for state management.
 *
 * Features:
 * - Assembly creation from selected 3D elements
 * - Assembly list view with status indicators
 * - Assembly suggestions (auto-detection)
 * - Quick actions (highlight, isolate, edit)
 */

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  EventEmitter,
  inject,
  OnDestroy,
  OnInit,
  Output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcAutocompleteComponent,
  ModusWcSelectComponent,
  ModusWcBadgeComponent,
  ModusWcIconComponent,
  ModusWcChipComponent,
  ModusWcInputLabelComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { extractModusValue } from '@hcworkspace/fabui-design/shared/util';
import {
  AssemblyFacade,
  AssemblyPanelType,
  DomainType,
  IFabItem,
  AssemblyPreview,
  AssemblyStatusType,
  getStatusColor,
  AssemblyCreateRequest,
  getNextAssemblyColor,
} from '@hcworkspace/fabui-design/shared/data-access';

interface AssemblyAutocompleteItem {
  value?: string;
  label?: string;
}

@Component({
  selector: 'fabui-assembly-panel',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcAutocompleteComponent,
    ModusWcBadgeComponent,
    ModusWcSelectComponent,
    ModusWcIconComponent,
    ModusWcChipComponent,
    ModusWcInputLabelComponent,
    ModusWcTabsComponent,
  ],
  templateUrl: './assembly-panel.component.html',
  styleUrl: './assembly-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssemblyPanelComponent implements OnInit, OnDestroy {
  private assemblyFacade = inject(AssemblyFacade);

  // Events to parent
  @Output() assemblySelected = new EventEmitter<string>();
  @Output() highlightAssembly = new EventEmitter<{ assemblyId: string; color?: string }>();
  @Output() isolateAssembly = new EventEmitter<string>();
  @Output() createAssemblyFromSelection = new EventEmitter<AssemblyCreateRequest>();

  // Panel state
  isOpen = signal(false);
  activeTab = signal<'list' | 'create' | 'suggestions'>('list');

  // State from facade (via subscriptions)
  allAssemblies = signal<IFabItem[]>([]);
  activeAssembly = signal<IFabItem | null>(null);
  selectedElementCount = signal(0);
  selectedElementIds = signal<string[]>([]);
  currentPreview = signal<AssemblyPreview | null>(null);
  loading = signal(false);
  previewLoading = signal(false);

  // Local form state — Prefix + Number pattern
  readonly prefix = signal('');
  /** The number suffix as a string, preserving leading zeros (e.g. "002", "02", "2") */
  readonly numberSuffix = signal('001');
  private userSetNumber = false;

  /** Numeric value parsed from the suffix string, used for auto-increment logic */
  readonly numberValue = computed(() => {
    const parsed = parseInt(this.numberSuffix(), 10);
    return isNaN(parsed) ? 0 : parsed;
  });

  /** Full assembled name from prefix + number suffix */
  readonly assemblyName = computed(() => {
    const p = this.prefix().trim();
    const n = this.numberSuffix().trim();
    if (!p) return '';
    return `${p}-${n}`;
  });

  /** Extract unique prefixes from existing assembly names */
  readonly existingPrefixes = computed(() => {
    const assemblies = this.allAssemblies();
    const prefixes = new Set<string>();
    for (const a of assemblies) {
      if (!a.name) continue;
      const dashIdx = a.name.lastIndexOf('-');
      if (dashIdx > 0) {
        prefixes.add(a.name.substring(0, dashIdx));
      }
    }
    return [...prefixes].sort();
  });

  /** Autocomplete items for the prefix field */
  readonly autocompleteItems = computed(() => {
    const current = this.prefix().trim().toLowerCase();
    return this.existingPrefixes().map((p) => ({
      label: p,
      value: p,
      visibleInMenu: !current || (p.toLowerCase().includes(current) && p.toLowerCase() !== current),
    }));
  });

  selectedDomain = signal<DomainType>(DomainType.Pipe);
  selectedWorkPackageId = signal<string>('');

  // Domain options for dropdown
  domainOptions = [
    { value: DomainType.Pipe, label: 'Piping' },
    { value: DomainType.Duct, label: 'Ductwork' },
    { value: DomainType.Electrical, label: 'Electrical' },
  ];

  // Status display helper
  AssemblyStatusType = AssemblyStatusType;
  getStatusColor = getStatusColor;

  constructor() {
    // When prefix changes and user hasn't manually set the number,
    // auto-suggest the next number based on existing assemblies
    effect(() => {
      const p = this.prefix();
      const assemblies = this.allAssemblies();
      if (!this.userSetNumber && p.trim()) {
        const { next, padding } = this.getNextNumberForPrefix(p.trim(), assemblies);
        this.numberSuffix.set(String(next).padStart(padding, '0'));
      }
    });

    // Subscribe to facade observables (Mike's pattern)
    this.assemblyFacade.allAssemblies$
      .pipe(takeUntilDestroyed())
      .subscribe((assemblies) => this.allAssemblies.set(assemblies));

    this.assemblyFacade.activeAssembly$
      .pipe(takeUntilDestroyed())
      .subscribe((assembly) => this.activeAssembly.set(assembly));

    this.assemblyFacade.selectedElementCount$
      .pipe(takeUntilDestroyed())
      .subscribe((count) => this.selectedElementCount.set(count));

    this.assemblyFacade.selectedElementIds$
      .pipe(takeUntilDestroyed())
      .subscribe((ids) => this.selectedElementIds.set(ids));

    this.assemblyFacade.currentPreview$.pipe(takeUntilDestroyed()).subscribe((preview) => {
      this.currentPreview.set(preview);
      if (preview?.suggestedName) {
        this.initFromAssemblyName(preview.suggestedName);
      }
    });

    this.assemblyFacade.loading$.pipe(takeUntilDestroyed()).subscribe((loading) => this.loading.set(loading));

    this.assemblyFacade.previewLoading$
      .pipe(takeUntilDestroyed())
      .subscribe((loading) => this.previewLoading.set(loading));

    // Listen for create success
    this.assemblyFacade.createAssemblySuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.resetCreateForm();
      this.activeTab.set('list');
    });
  }

  ngOnInit(): void {
    // Initialize
  }

  ngOnDestroy(): void {
    // Cleanup handled by takeUntilDestroyed
  }

  // ============================================
  // PANEL ACTIONS
  // ============================================

  toggle(): void {
    this.isOpen.update((v) => !v);
  }

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
    this.assemblyFacade.closePanel();
  }

  // ============================================
  // TAB NAVIGATION
  // ============================================

  setTab(tab: 'list' | 'create' | 'suggestions'): void {
    this.activeTab.set(tab);
    if (tab === 'create') {
      this.assemblyFacade.startAssemblyCreation();
    }
  }

  // ============================================
  // ASSEMBLY LIST ACTIONS
  // ============================================

  onAssemblyClick(assembly: IFabItem): void {
    this.assemblyFacade.setActiveAssembly(assembly.id);
    this.assemblySelected.emit(assembly.id);
  }

  onAssemblyHighlight(assembly: IFabItem): void {
    this.highlightAssembly.emit({ assemblyId: assembly.id, color: assembly.assemblyColor });
    this.assemblyFacade.highlightAssembly(assembly.id, assembly.assemblyColor);
  }

  onAssemblyIsolate(assembly: IFabItem): void {
    this.isolateAssembly.emit(assembly.id);
    this.assemblyFacade.isolateAssembly(assembly.id);
  }

  onShowAll(): void {
    this.assemblyFacade.showAllAssemblies();
    this.assemblyFacade.clearHighlight();
  }

  // ============================================
  // ASSEMBLY CREATION
  // ============================================

  onPrefixInputChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.prefix.set(value);
    this.userSetNumber = false; // reset so auto-increment kicks in
    this.assemblyFacade.setAssemblyName(this.assemblyName());
  }

  onPrefixItemSelect(event: CustomEvent<AssemblyAutocompleteItem> | AssemblyAutocompleteItem): void {
    const item = event?.detail ?? event;
    const value = item?.value ?? item?.label ?? '';
    this.prefix.set(value);
    this.userSetNumber = false;
    this.assemblyFacade.setAssemblyName(this.assemblyName());
  }

  onNumberChange(event: CustomEvent<string> | Event): void {
    const raw = extractModusValue(event);
    this.numberSuffix.set(raw);
    this.userSetNumber = true;
    this.assemblyFacade.setAssemblyName(this.assemblyName());
  }

  onDomainChange(event: CustomEvent): void {
    this.selectedDomain.set(event.detail as DomainType);
  }

  generatePreview(): void {
    const elementIds = this.selectedElementIds();
    if (elementIds.length > 0) {
      this.assemblyFacade.generateAssemblyPreview(
        elementIds,
        'current-model', // TODO: Get actual model ID
        this.selectedDomain()
      );
    }
  }

  createAssembly(): void {
    const elementIds = this.selectedElementIds();
    if (elementIds.length === 0 || !this.assemblyName()) {
      return;
    }

    // Get used colors for generating a new one
    const usedColors = this.allAssemblies()
      .map((s) => s.assemblyColor)
      .filter((c): c is string => !!c);

    const request: AssemblyCreateRequest = {
      name: this.assemblyName(),
      elementIds,
      modelId: 'current-model', // TODO: Get actual model ID
      domain: this.selectedDomain(),
      workPackageId: this.selectedWorkPackageId() || undefined,
      color: getNextAssemblyColor(usedColors),
    };

    this.assemblyFacade.createAssembly(request);
    this.createAssemblyFromSelection.emit(request);
  }

  cancelCreate(): void {
    this.assemblyFacade.cancelAssemblyCreation();
    this.resetCreateForm();
    this.activeTab.set('list');
  }

  private resetCreateForm(): void {
    this.prefix.set('');
    this.numberSuffix.set('001');
    this.userSetNumber = false;
    this.selectedWorkPackageId.set('');
  }

  // ============================================
  // STATUS HELPERS
  // ============================================

  getAssemblyStatusLabel(assembly: IFabItem): string {
    return assembly.fabDataAssembly?.assemblyStatus || AssemblyStatusType.None;
  }

  getAssemblyStatusBadgeColor(
    assembly: IFabItem
  ): 'success' | 'warning' | 'danger' | 'primary' | 'secondary' | 'tertiary' {
    const status = assembly.fabDataAssembly?.assemblyStatus || AssemblyStatusType.None;
    switch (status) {
      case AssemblyStatusType.ReadyForFabrication:
        return 'warning';
      case AssemblyStatusType.InFabrication:
        return 'primary';
      case AssemblyStatusType.Fabricated:
        return 'success';
      case AssemblyStatusType.Shipped:
        return 'secondary';
      case AssemblyStatusType.Installed:
        return 'success';
      default:
        return 'tertiary';
    }
  }

  // ============================================
  // DIMENSION HELPERS
  // ============================================

  formatDimension(mm: number): string {
    // Convert to feet and inches for imperial
    const inches = mm / 25.4;
    const feet = Math.floor(inches / 12);
    const remainingInches = Math.round(inches % 12);

    if (feet > 0) {
      return `${feet}' ${remainingInches}"`;
    }
    return `${remainingInches}"`;
  }

  // ============================================
  // PREFIX + NUMBER HELPERS
  // ============================================

  /** Parse a name like "CW-003" into prefix and number suffix, then set signals */
  private initFromAssemblyName(name: string): void {
    if (!name) return;
    const dashIdx = name.lastIndexOf('-');
    if (dashIdx > 0) {
      this.prefix.set(name.substring(0, dashIdx));
      const suffixStr = name.substring(dashIdx + 1);
      if (suffixStr.length > 0) {
        this.numberSuffix.set(suffixStr);
      }
    } else {
      this.prefix.set(name);
    }
  }

  /**
   * Scan existing assemblies for names matching the prefix pattern
   * and return the next available number plus the padding length to preserve.
   */
  private getNextNumberForPrefix(prefix: string, assemblies: IFabItem[]): { next: number; padding: number } {
    const lowerPrefix = prefix.toLowerCase();
    let maxNumber = 0;
    let detectedPadding = 3;

    for (const assembly of assemblies) {
      if (!assembly.name) continue;
      const name = assembly.name.toLowerCase();

      if (name.startsWith(lowerPrefix + '-')) {
        const suffix = assembly.name.substring(prefix.length + 1);
        const num = parseInt(suffix, 10);
        if (!isNaN(num) && num > maxNumber) {
          maxNumber = num;
          detectedPadding = Math.max(suffix.length, 3);
        }
      }
    }

    return { next: maxNumber + 1, padding: detectedPadding };
  }
}
