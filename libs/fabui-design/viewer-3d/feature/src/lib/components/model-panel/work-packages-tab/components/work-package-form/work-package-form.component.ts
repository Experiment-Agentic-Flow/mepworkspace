import { Component, input, output, signal, computed, OnInit, effect, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcAutocompleteComponent,
  ModusWcTextareaComponent,
  ModusWcIconComponent,
  ModusWcCheckboxComponent,
  ModusWcCollapseComponent,
  ModusWcBadgeComponent,
  ModusWcAlertComponent,
  ModusWcChipComponent,
  ModusWcInputLabelComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';

/** Emitted on create — contains all data. */
export interface WorkPackageFormData {
  name: string;
  startDate: string;
  endDate: string;
  color: string;
  description: string;
  assemblyIds: string[];
  looseElementIds: string[];
}

/** Emitted when saving a single section in edit mode. */
export interface WorkPackageDetailsData {
  name: string;
  startDate: string;
  endDate: string;
  color: string;
  description: string;
}
export interface WorkPackageAssemblyData {
  assemblyIds: string[];
}
export interface WorkPackageLooseData {
  looseElementIds: string[];
}

@Component({
  selector: 'fabui-work-package-form',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcAutocompleteComponent,
    ModusWcTextareaComponent,
    ModusWcIconComponent,
    ModusWcCheckboxComponent,
    ModusWcCollapseComponent,
    ModusWcBadgeComponent,
    ModusWcAlertComponent,
    ModusWcChipComponent,
    ModusWcInputLabelComponent,
  ],
  templateUrl: './work-package-form.component.html',
  styleUrl: './work-package-form.component.scss',
})
export class WorkPackageFormComponent implements OnInit {
  // Inputs
  readonly nextColor = input<string>('#aa1818');
  readonly loading = input<boolean>(false);
  readonly editingWorkPackage = input<IFabItem | null>(null);
  readonly existingCount = input<number>(0);
  readonly allAssemblies = input<IFabItem[]>([]);
  readonly allWorkPackages = input<IFabItem[]>([]);
  readonly selectedElementIds = input<string[]>([]);
  readonly loosePartToWpMap = input<Record<string, string>>({});

  // Outputs — create mode
  readonly formCreated = output<WorkPackageFormData>();
  // Outputs — edit mode (per-section)
  readonly detailsSubmitted = output<WorkPackageDetailsData>();
  readonly assembliesSubmitted = output<WorkPackageAssemblyData>();
  readonly looseElementsSubmitted = output<WorkPackageLooseData>();
  readonly cancelRequested = output<void>();
  readonly clearSelectionRequested = output<void>();
  readonly removeElementRequested = output<string>();

  // Convenience
  readonly isCreateMode = computed(() => !this.editingWorkPackage());

  // Form field state — Prefix + Number pattern
  readonly prefix = signal('');
  /** The number suffix as a string, preserving leading zeros (e.g. "001") */
  readonly numberSuffix = signal('001');
  private userSetNumber = false;

  /** Assembled name from prefix + number suffix */
  readonly name = computed(() => {
    const p = this.prefix().trim();
    const n = this.numberSuffix().trim();
    if (!p) return '';
    return `${p}-${n}`;
  });

  /** Numeric value parsed from the suffix string */
  readonly numberValue = computed(() => {
    const parsed = parseInt(this.numberSuffix(), 10);
    return isNaN(parsed) ? 0 : parsed;
  });

  /** Extract unique prefixes from existing work package names */
  readonly existingPrefixes = computed(() => {
    const wps = this.allWorkPackages();
    const prefixes = new Set<string>();
    for (const wp of wps) {
      if (!wp.name) continue;
      const dashIdx = wp.name.lastIndexOf('-');
      if (dashIdx > 0) {
        prefixes.add(wp.name.substring(0, dashIdx));
      }
    }
    return [...prefixes].sort();
  });

  /** Autocomplete items for the prefix field */
  readonly prefixAutocompleteItems = computed(() => {
    const current = this.prefix().trim().toLowerCase();
    return this.existingPrefixes().map((p) => ({
      label: p,
      value: p,
      visibleInMenu: !current || (p.toLowerCase().includes(current) && p.toLowerCase() !== current),
    }));
  });

  readonly startDate = signal('');
  readonly endDate = signal('');
  readonly color = signal('#aa1818');
  readonly description = signal('');

  // Assembly checklist state
  readonly selectedAssemblyIds = signal<Set<string>>(new Set());
  readonly assemblySearch = signal('');

  // Section expand state
  readonly detailsSectionExpanded = signal(false);
  readonly assemblySectionExpanded = signal(false);
  readonly looseSectionExpanded = signal(false);

  // Computed
  readonly selectedAssemblyCount = computed(() => this.selectedAssemblyIds().size);
  readonly looseElementCount = computed(() => this.selectedElementIds().length);

  readonly isDetailsValid = computed(() =>
    this.name().trim().length > 0 &&
    this.startDate().length > 0 &&
    this.endDate().length > 0 &&
    this.startDate() <= this.endDate()
  );

  /** For create mode — require at least a name (dates optional at creation). */
  readonly isCreateValid = computed(() => this.name().trim().length > 0);

  /** Filtered assembly checklist (only unassigned or belonging to this WP). */
  readonly filteredAssemblies = computed(() => {
    const search = this.assemblySearch().toLowerCase().trim();
    const selected = this.selectedAssemblyIds();
    const editingWpId = this.editingWorkPackage()?.id || null;

    return this.allAssemblies()
      .filter((a) => !a.workPackageId || a.workPackageId === editingWpId)
      .map((assembly) => ({ assembly, checked: selected.has(assembly.id) }))
      .filter((item) => {
        if (!search) return true;
        return item.assembly.name.toLowerCase().includes(search) ||
               item.assembly.id.toLowerCase().includes(search);
      });
  });

  /** Build a map of elementId → assemblyId for auto-detection. */
  private readonly elementToAssemblyMap = computed(() => {
    const map: Record<string, string> = {};
    const editingWpId = this.editingWorkPackage()?.id || null;
    for (const assembly of this.allAssemblies()) {
      // Only consider assemblies that are unassigned or belong to this WP
      if (assembly.workPackageId && assembly.workPackageId !== editingWpId) continue;
      if (assembly.itemIds) {
        for (const eid of assembly.itemIds) {
          map[eid] = assembly.id;
        }
      }
    }
    return map;
  });

  constructor() {
    // Populate form fields when editing
    effect(() => {
      const wp = this.editingWorkPackage();
      if (wp) {
        this.initFromName(wp.name);
        this.userSetNumber = true; // Don't auto-increment in edit mode
        this.startDate.set(this.dateToString(wp.startDate));
        this.endDate.set(this.dateToString(wp.deliveryDate));
        this.color.set(wp.workPackageColor || this.nextColor());
        this.description.set(wp.description || '');
      }
    });

    // Auto-suggest number when prefix changes (create mode only)
    effect(() => {
      const p = this.prefix();
      const wps = this.allWorkPackages();
      if (!this.userSetNumber && !this.editingWorkPackage() && p.trim()) {
        const { next, padding } = this.getNextNumberForPrefix(p.trim(), wps);
        this.numberSuffix.set(String(next).padStart(padding, '0'));
      }
    });

    // Set color from nextColor when creating
    effect(() => {
      if (!this.editingWorkPackage()) {
        this.color.set(this.nextColor());
      }
    });

    // Pre-populate assembly checklist
    effect(() => {
      const wp = this.editingWorkPackage();
      const assemblies = this.allAssemblies();
      if (wp) {
        const ids = new Set(assemblies.filter((a) => a.workPackageId === wp.id).map((a) => a.id));
        this.selectedAssemblyIds.set(ids);
      } else {
        this.selectedAssemblyIds.set(new Set());
      }
    });

    // Sync assemblies checklist from viewer selection (create mode).
    // Adds assemblies whose elements are selected, removes those whose
    // elements are no longer in the selection.  Uses untracked() to read
    // selectedAssemblyIds so manual checklist toggles don't re-trigger.
    effect(() => {
      if (!this.isCreateMode()) return;
      const selectedIds = this.selectedElementIds();
      const map = this.elementToAssemblyMap();

      const detected = new Set<string>();
      for (const eid of selectedIds) {
        const assemblyId = map[eid];
        if (assemblyId) {
          detected.add(assemblyId);
        }
      }

      const current = untracked(() => this.selectedAssemblyIds());
      const same =
        detected.size === current.size &&
        [...detected].every((id) => current.has(id));

      if (!same) {
        this.selectedAssemblyIds.set(detected);
      }
    });

    // Set accordion expand states
    effect(() => {
      const wp = this.editingWorkPackage();
      if (wp) {
        // Edit mode: all sections expanded and editable
        this.detailsSectionExpanded.set(true);
        this.assemblySectionExpanded.set(true);
        this.looseSectionExpanded.set(true);
      } else {
        // Create mode: details open, assemblies & loose collapsed
        this.assemblySectionExpanded.set(false);
        this.looseSectionExpanded.set(false);
        this.detailsSectionExpanded.set(true);
      }
    });
  }

  ngOnInit(): void {
    if (!this.editingWorkPackage()) {
      // Default prefix for work packages
      const lastPrefix = this.getMostRecentPrefix();
      this.prefix.set(lastPrefix || 'WP');
      // Auto-increment will set the number via the effect
    }
  }

  // ============================================
  // FORM FIELD HANDLERS
  // ============================================

  onPrefixInputChange(event: any): void {
    const value = event?.detail?.target?.value ?? event?.target?.value ?? '';
    this.prefix.set(value);
    this.userSetNumber = false;
  }

  onPrefixItemSelect(event: any): void {
    const item = event?.detail ?? event;
    const value = item?.value ?? item?.label ?? '';
    this.prefix.set(value);
    this.userSetNumber = false;
  }

  onNumberChange(event: any): void {
    const raw = event?.target?.value ?? event?.detail?.target?.value ?? '';
    this.numberSuffix.set(raw);
    this.userSetNumber = true;
  }

  /** Handle date change from modus-wc-text-input type="date". */
  onDateInputChange(event: any, which: 'start' | 'end'): void {
    const value = typeof event === 'string'
      ? event
      : event.target?.value ?? event.detail?.value ?? event.detail ?? '';
    if (which === 'start') {
      this.startDate.set(value);
    } else {
      this.endDate.set(value);
    }
  }

  onDescriptionChange(event: any): void {
    const value = typeof event === 'string' ? event : event.detail ?? event.target?.value ?? '';
    this.description.set(value);
  }

  onAssemblySearchChange(event: any): void {
    const value = typeof event === 'string' ? event : event.target?.value ?? event.detail?.value ?? event.detail ?? '';
    this.assemblySearch.set(value);
  }

  onAssemblyToggle(assembly: IFabItem): void {
    const current = new Set(this.selectedAssemblyIds());
    if (current.has(assembly.id)) { current.delete(assembly.id); } else { current.add(assembly.id); }
    this.selectedAssemblyIds.set(current);
  }

  // ============================================
  // LOOSE ELEMENT HANDLERS
  // ============================================

  onClearLooseSelection(): void { this.clearSelectionRequested.emit(); }
  onRemoveLooseElement(elementId: string): void { this.removeElementRequested.emit(elementId); }

  // ============================================
  // SAVE / CREATE ACTIONS
  // ============================================

  onCreate(): void {
    if (!this.isCreateValid()) return;
    this.formCreated.emit({
      name: this.name().trim(),
      startDate: this.startDate(),
      endDate: this.endDate(),
      color: this.color(),
      description: this.description().trim(),
      assemblyIds: [...this.selectedAssemblyIds()],
      looseElementIds: [...this.selectedElementIds()],
    });

    // Auto-bump number for next WP (Create & Continue), preserving padding
    const currentSuffix = this.numberSuffix();
    const currentNum = this.numberValue();
    const padLen = currentSuffix.length;
    this.numberSuffix.set(String(currentNum + 1).padStart(padLen, '0'));
    this.userSetNumber = true;
  }

  /** Save all sections at once (edit mode). */
  onSaveAll(): void {
    if (!this.isCreateValid()) return;
    // Save details
    this.detailsSubmitted.emit({
      name: this.name().trim(),
      startDate: this.startDate(),
      endDate: this.endDate(),
      color: this.color(),
      description: this.description().trim(),
    });
    // Save assemblies
    this.assembliesSubmitted.emit({ assemblyIds: [...this.selectedAssemblyIds()] });
    // Save loose elements
    this.looseElementsSubmitted.emit({ looseElementIds: [...this.selectedElementIds()] });
  }

  onCancel(): void { this.cancelRequested.emit(); }

  /** Reset form fields for the next WP while preserving prefix + bumped number. */
  resetForNextCreate(nextColor: string): void {
    this.startDate.set('');
    this.endDate.set('');
    this.color.set(nextColor);
    this.description.set('');
    this.selectedAssemblyIds.set(new Set());
    this.assemblySearch.set('');
    this.detailsSectionExpanded.set(true);
    this.assemblySectionExpanded.set(false);
    this.looseSectionExpanded.set(false);
  }

  // ============================================
  // HELPERS
  // ============================================

  private dateToString(date: Date | undefined | null): string {
    if (!date) return '';
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';
    return d.toISOString().split('T')[0];
  }

  // ============================================
  // PREFIX + NUMBER HELPERS
  // ============================================

  /** Parse a name like "WP-003" into prefix and number suffix */
  private initFromName(name: string): void {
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

  /** Get the prefix from the most recently created work package */
  private getMostRecentPrefix(): string | null {
    const wps = this.allWorkPackages();
    if (wps.length === 0) return null;

    for (let i = wps.length - 1; i >= 0; i--) {
      const name = wps[i].name;
      if (!name) continue;
      const dashIdx = name.lastIndexOf('-');
      if (dashIdx > 0) {
        return name.substring(0, dashIdx);
      }
    }
    return null;
  }

  /** Scan existing WPs for names matching the prefix pattern and return next number + padding */
  private getNextNumberForPrefix(prefix: string, workPackages: IFabItem[]): { next: number; padding: number } {
    const lowerPrefix = prefix.toLowerCase();
    let maxNumber = 0;
    let detectedPadding = 3;

    for (const wp of workPackages) {
      if (!wp.name) continue;
      const name = wp.name.toLowerCase();

      if (name.startsWith(lowerPrefix + '-')) {
        const suffix = wp.name.substring(prefix.length + 1);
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
