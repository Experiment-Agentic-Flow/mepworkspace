import { ChangeDetectionStrategy, Component, input, output, signal, computed, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcAutocompleteComponent,
  ModusWcTextInputComponent,
  ModusWcIconComponent,
  ModusWcChipComponent,
  ModusWcInputLabelComponent,
  ModusWcTooltipComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { extractModusValue } from '@hcworkspace/fabui-design/shared/util';
import { DomainType, IFabItem, AssemblyPreview } from '@hcworkspace/fabui-design/shared/data-access';
import { isAssignableWorkPackage } from '@hcworkspace/fabui-design/work-packages/data-access';

export interface AssemblyFormData {
  name: string;
  domain: DomainType;
  workPackageId: string | null;
  color: string | null;
}

@Component({
  selector: 'fabui-assembly-form',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcAutocompleteComponent,
    ModusWcTextInputComponent,
    ModusWcIconComponent,
    ModusWcChipComponent,
    ModusWcInputLabelComponent,
    ModusWcTooltipComponent,
  ],
  templateUrl: './assembly-form.component.html',
  styleUrl: './assembly-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssemblyFormComponent implements OnInit {
  // Inputs
  readonly selectedCount = input<number>(0);
  readonly selectedElementIds = input<string[]>([]);
  readonly loosePartToWpMap = input<Record<string, string>>({});
  readonly workPackages = input<IFabItem[]>([]);
  readonly allAssemblies = input<IFabItem[]>([]);
  readonly loading = input<boolean>(false);
  readonly suggestedName = input<string>('');
  readonly preview = input<AssemblyPreview | null>(null);
  /** When set, the form is in edit mode — pre-populates and uses "Save" instead of "Create" */
  readonly editingAssembly = input<IFabItem | null>(null);

  // Outputs
  readonly formSubmitted = output<AssemblyFormData>();
  readonly cancelRequested = output<void>();
  readonly formChanged = output<AssemblyFormData>();

  // Form state signals
  /** Domain auto-detected from the majority domain of the preview's parts */
  readonly detectedDomain = computed(() => {
    const p = this.preview();
    if (!p?.parts?.length) return DomainType.Pipe;
    const counts = new Map<DomainType, number>();
    for (const part of p.parts) {
      counts.set(part.domain, (counts.get(part.domain) || 0) + 1);
    }
    let best = DomainType.Pipe;
    let max = 0;
    for (const [domain, count] of counts) {
      if (count > max) {
        max = count;
        best = domain;
      }
    }
    return best;
  });
  readonly selectedWorkPackageId = signal<string>('');
  /** Text in the Work Package autocomplete (label display + filter). */
  readonly workPackageInputText = signal<string>('');
  readonly selectedColor = signal<string | null>(null);

  // Prefix + number state
  readonly prefix = signal('');
  /** The number suffix as a string, preserving leading zeros (e.g. "002", "02", "2") */
  readonly numberSuffix = signal('001');
  private userSetNumber = false; // tracks if user manually typed a number

  // Computed
  readonly canCreate = computed(() => this.selectedCount() > 0);

  /** Numeric value parsed from the suffix string, used for auto-increment logic */
  readonly numberValue = computed(() => {
    const parsed = parseInt(this.numberSuffix(), 10);
    return isNaN(parsed) ? 0 : parsed;
  });

  readonly assembledName = computed(() => {
    const p = this.prefix().trim();
    const n = this.numberSuffix().trim();
    if (!p) return '';
    return `${p}-${n}`;
  });

  private readonly MAX_NAME_LENGTH = 100;

  /** Validation error for the assembled name, or null if valid */
  readonly nameValidationError = computed<string | null>(() => {
    const name = this.assembledName();
    if (!name) return null;

    if (name.length > this.MAX_NAME_LENGTH) {
      return `Assembly name is too long (max ${this.MAX_NAME_LENGTH} characters)`;
    }

    const lowerName = name.toLowerCase();
    const editingId = this.editingAssembly()?.id;
    const duplicate = this.allAssemblies().find(
      (a) => a.name.toLowerCase() === lowerName && a.id !== editingId
    );
    if (duplicate) {
      return `An assembly named "${duplicate.name}" already exists`;
    }

    return null;
  });

  readonly isFormValid = computed(
    () =>
      this.prefix().trim().length > 0 &&
      this.numberSuffix().trim().length > 0 &&
      this.numberValue() >= 1 &&
      this.canCreate() &&
      this.nameValidationError() === null
  );

  /** Extract unique prefixes from existing assembly names (everything before the last dash) */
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

  /** Whether the WP was auto-assigned (not manually picked by user) */
  readonly isAutoAssignedWp = computed(() => !this.userSetWorkPackage && this.selectedWorkPackageId() !== '');

  /**
   * When selected elements span multiple work packages, returns the conflicting WP objects
   * so the UI can warn the user and prompt them to pick one explicitly.
   * Null when there is no conflict (0 or 1 WP detected).
   */
  readonly multipleWpConflict = computed<IFabItem[] | null>(() => {
    if (this.isEditMode()) return null;
    const elementIds = this.selectedElementIds();
    const wpMap = this.loosePartToWpMap();
    if (!elementIds.length || !Object.keys(wpMap).length) return null;

    const wpIds = new Set<string>();
    for (const eid of elementIds) {
      const wpId = wpMap[eid];
      if (wpId) wpIds.add(wpId);
    }

    if (wpIds.size <= 1) return null;

    return this.workPackages().filter((wp) => wpIds.has(wp.id));
  });

  /** Comma-separated names of conflicting WPs for display in the warning. */
  readonly conflictingWpNames = computed(() => {
    const conflict = this.multipleWpConflict();
    if (!conflict) return '';
    return conflict.map((wp) => wp.name || wp.id).join(', ');
  });

  /**
   * Work package dropdown items.
   *
   * Display policy (agreed 2026-04-24, US-3):
   *  - Initial menu (no filter text) shows only WPs in **Draft** status — the most
   *    common target when creating assemblies. `None` is always shown.
   *  - Typing in the filter reveals WPs in any status that match (so non-Draft WPs
   *    remain reachable via search).
   *  - WPs in a non-assignable status (e.g. Complete) stay disabled either way.
   *
   * Filter matching is substring-based (includes) so mid-string queries work
   * (e.g. `L1` matches both `L1-HWS` and `HWS-L1A`).
   */
  readonly workPackageAutocompleteItems = computed(() => {
    const filterText = this.workPackageInputText().toLowerCase().trim();
    const autoId = this.isAutoAssignedWp() ? this.selectedWorkPackageId() : null;
    const hasFilter = filterText.length > 0;
    const items: { label: string; value: string; visibleInMenu: boolean; disabled?: boolean }[] = [];

    const noneLabel = 'None';
    items.push({
      label: noneLabel,
      value: '',
      visibleInMenu: !hasFilter || noneLabel.toLowerCase().includes(filterText),
    });

    for (const wp of this.workPackages()) {
      const label = this.buildWpMenuLabel(wp, autoId);
      const status = this.workPackageLifecycleStatus(wp);
      const assignable = isAssignableWorkPackage(status);
      const isDraft = status === 'Draft';
      const matches =
        label.toLowerCase().includes(filterText) ||
        wp.name.toLowerCase().includes(filterText);

      items.push({
        label,
        value: wp.id,
        visibleInMenu: hasFilter ? matches : isDraft,
        disabled: !assignable,
      });
    }
    return items;
  });

  /** Tracks whether the user manually picked a WP — don't override their choice */
  private userSetWorkPackage = false;

  /** Whether we are in edit mode (editing an existing assembly) */
  readonly isEditMode = computed(() => this.editingAssembly() !== null);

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

    // Auto-detect work package from selected elements (only in create mode)
    effect(() => {
      if (this.isEditMode() || this.userSetWorkPackage) return;

      const elementIds = this.selectedElementIds();
      const wpMap = this.loosePartToWpMap();
      if (!elementIds.length || !Object.keys(wpMap).length) {
        this.selectedWorkPackageId.set('');
        this.workPackageInputText.set('');
        return;
      }

      const wpIds = new Set<string>();
      for (const eid of elementIds) {
        const wpId = wpMap[eid];
        if (wpId) wpIds.add(wpId);
      }

      const autoHighlightId = wpIds.size === 1 ? [...wpIds][0] : null;

      if (wpIds.size === 1) {
        const id = [...wpIds][0];
        const wp = this.workPackages().find((w) => w.id === id);
        if (wp && isAssignableWorkPackage(this.workPackageLifecycleStatus(wp))) {
          this.selectedWorkPackageId.set(id);
          this.workPackageInputText.set(this.buildWpMenuLabel(wp, autoHighlightId));
        } else {
          this.selectedWorkPackageId.set('');
          this.workPackageInputText.set('');
        }
      } else if (wpIds.size === 0) {
        this.selectedWorkPackageId.set('');
        this.workPackageInputText.set('');
      } else if (wpIds.size > 1) {
        if (!this.userSetWorkPackage) {
          this.selectedWorkPackageId.set('');
          this.workPackageInputText.set('');
        }
      }
    });
  }

  ngOnInit(): void {
    const editing = this.editingAssembly();

    if (editing) {
      // Edit mode: pre-populate from the existing assembly
      // Lock the number BEFORE setting prefix so the auto-increment effect won't overwrite it
      this.userSetNumber = true;
      this.initFromAssemblyName(editing.name);
      if (editing.assemblyColor) {
        this.selectedColor.set(editing.assemblyColor);
      }
      if (editing.workPackageId) {
        this.userSetWorkPackage = true;
        this.selectedWorkPackageId.set(editing.workPackageId);
        const wp = this.workPackages().find((w) => w.id === editing.workPackageId);
        this.workPackageInputText.set(
          wp ? this.buildWpMenuLabel(wp, null) : editing.workPackageId
        );
      }
    } else {
      // Create mode: prefer the last-used prefix from existing assemblies,
      // fall back to the domain-based suggestedName only if no assemblies exist.
      const lastPrefix = this.getMostRecentPrefix();
      if (lastPrefix) {
        this.prefix.set(lastPrefix);
        // Auto-increment will kick in via the constructor effect
      } else {
        const suggested = this.suggestedName();
        if (suggested) {
          this.initFromAssemblyName(suggested);
        }
      }
    }
  }

  /**
   * Get the prefix from the most recently created assembly.
   * Returns null if no assemblies exist or none have a parseable prefix.
   */
  private getMostRecentPrefix(): string | null {
    const assemblies = this.allAssemblies();
    if (assemblies.length === 0) return null;

    // The last assembly in the list is typically the most recently created
    for (let i = assemblies.length - 1; i >= 0; i--) {
      const name = assemblies[i].name;
      if (!name) continue;
      const dashIdx = name.lastIndexOf('-');
      if (dashIdx > 0) {
        return name.substring(0, dashIdx);
      }
    }
    return null;
  }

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

  // ============================================
  // PREFIX HANDLERS (modus-wc-autocomplete)
  // ============================================

  onPrefixInputChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.prefix.set(value);
    this.userSetNumber = false; // reset so auto-increment kicks in
  }

  onPrefixItemSelect(event: CustomEvent<{ value?: string; label?: string }>): void {
    const item = event.detail;
    const value = item?.value ?? item?.label ?? '';
    this.prefix.set(value);
    this.userSetNumber = false; // trigger auto-increment for this prefix
  }

  // ============================================
  // NUMBER HANDLER (modus-wc-text-input)
  // ============================================

  onNumberChange(event: CustomEvent<string> | Event): void {
    const raw = extractModusValue(event);
    this.numberSuffix.set(raw);
    this.userSetNumber = true;
  }

  // ============================================
  // FORM HANDLERS
  // ============================================

  onWorkPackageComboInput(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.workPackageInputText.set(value);
    if (!value.trim()) {
      this.selectedWorkPackageId.set('');
      this.userSetWorkPackage = false;
      return;
    }
    const id = this.selectedWorkPackageId();
    if (!id) return;
    const wp = this.workPackages().find((w) => w.id === id);
    if (!wp) return;
    const fullLabel = this.buildWpMenuLabel(wp, this.isAutoAssignedWp() ? id : null);
    const v = value.trim().toLowerCase();
    const fl = fullLabel.toLowerCase();
    // Substring match keeps the current selection aligned with the Draft-default
    // dropdown's partial-match filtering behaviour (e.g. typing `L1` must not
    // drop a currently-selected `HWS-L1A`).
    if (v !== fl && !fl.includes(v)) {
      this.selectedWorkPackageId.set('');
      this.userSetWorkPackage = false;
    }
  }

  onWorkPackageItemSelect(event: CustomEvent<{ value?: string; label?: string; disabled?: boolean }>): void {
    const item = event.detail;
    if (item?.disabled) {
      return;
    }
    const value = item?.value ?? item?.label ?? '';
    this.selectedWorkPackageId.set(value);
    this.workPackageInputText.set(item?.label ?? '');
    this.userSetWorkPackage = true;
  }

  onSubmit(): void {
    if (this.isFormValid()) {
      const data: AssemblyFormData = {
        name: this.assembledName(),
        domain: this.detectedDomain(),
        workPackageId: this.selectedWorkPackageId() || null,
        color: this.selectedColor(),
      };
      this.formSubmitted.emit(data);

      if (!this.isEditMode()) {
        // Auto-bump number for next assembly (Create & Continue), preserving padding
        const currentSuffix = this.numberSuffix();
        const currentNum = this.numberValue();
        const padLen = currentSuffix.length;
        this.numberSuffix.set(String(currentNum + 1).padStart(padLen, '0'));
        this.userSetNumber = true; // keep the bumped number
      }
    }
  }

  reset(): void {
    this.selectedWorkPackageId.set('');
    this.workPackageInputText.set('');
    this.selectedColor.set(null);
    // Keep prefix, reset number suffix to auto
    this.numberSuffix.set('001');
    this.userSetNumber = false;
    this.userSetWorkPackage = false;
  }

  private workPackageLifecycleStatus(wp: IFabItem): string | undefined {
    return wp.fabDataWorkPackage?.status;
  }

  private buildWpMenuLabel(wp: IFabItem, autoAssignedToId: string | null): string {
    const status = this.workPackageLifecycleStatus(wp);
    const assignable = isAssignableWorkPackage(status);
    let label = wp.name || wp.id;
    if (!assignable) label = `${label} (${status ?? 'unknown'} — locked)`;
    else if (autoAssignedToId && wp.id === autoAssignedToId) label = `${wp.name} (auto-assigned)`;
    return label;
  }

  // ============================================
  // AUTO-INCREMENT LOGIC
  // ============================================

  /**
   * Scan existing assemblies for names matching the prefix pattern
   * and return the next available number plus the padding length to preserve.
   *
   * E.g. if assemblies have "CW-001", "CW-002", "CW-005", returns { next: 6, padding: 3 }.
   */
  private getNextNumberForPrefix(prefix: string, assemblies: IFabItem[]): { next: number; padding: number } {
    const lowerPrefix = prefix.toLowerCase();
    let maxNumber = 0;
    let detectedPadding = 3; // default padding

    for (const assembly of assemblies) {
      if (!assembly.name) continue;
      const name = assembly.name.toLowerCase();

      // Check if name starts with the prefix followed by a dash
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
