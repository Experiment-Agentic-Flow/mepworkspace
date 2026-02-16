import { Component, input, output, signal, computed, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcAutocompleteComponent,
  ModusWcTextInputComponent,
  ModusWcSelectComponent,
  ModusWcIconComponent,
  ModusWcChipComponent,
  ModusWcInputLabelComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { DomainType, IFabItem } from '@hcworkspace/fabui-design/shared/data-access';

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
    ModusWcSelectComponent,
    ModusWcIconComponent,
    ModusWcChipComponent,
    ModusWcInputLabelComponent,
  ],
  template: `
    <div class="assembly-form" [class.disabled]="!canCreate()">
      <!-- Assembly Name: Prefix + Number -->
      <div class="form-group">
        <div class="name-row">
          <div class="prefix-field">
            <modus-wc-input-label label-text="Prefix" size="md"></modus-wc-input-label>
            <modus-wc-autocomplete
              [value]="prefix()"
              placeholder="e.g. L7A2HW"
              size="md"
              [disabled]="!canCreate()"
              debounce-ms="0"
              [items]="autocompleteItems()"
              (inputChange)="onPrefixInputChange($event)"
              (itemSelect)="onPrefixItemSelect($event)">
            </modus-wc-autocomplete>
          </div>

          <div class="number-field">
            <modus-wc-input-label label-text="Number" size="md"></modus-wc-input-label>
            <modus-wc-text-input
              [value]="numberSuffix()"
              placeholder="001"
              size="md"
              [disabled]="!canCreate()"
              (inputChange)="onNumberChange($event)">
            </modus-wc-text-input>
          </div>
        </div>
        <!-- Preview of full name -->
        @if (prefix() && numberSuffix()) {
          <div class="name-preview">
            <modus-wc-chip
              [label]="assembledName()"
              variant="outlined"
              size="sm">
              <modus-wc-icon name="label" decorative size="xs"></modus-wc-icon>
            </modus-wc-chip>
          </div>
        }
      </div>

      <!-- Domain Selection -->
      <div class="form-group">
        <modus-wc-input-label label-text="Domain" size="md"></modus-wc-input-label>
        <div class="domain-buttons">
          @for (option of domainOptions; track option.value) {
            <button
              type="button"
              class="domain-btn"
              [class.active]="selectedDomain() === option.value"
              [disabled]="!canCreate()"
              (click)="onDomainSelect(option.value)">
              <modus-wc-icon [name]="option.icon" decorative size="md"></modus-wc-icon>
              {{ option.label }}
            </button>
          }
        </div>
      </div>

      <!-- Work Package (Optional) -->
      @if (workPackages().length > 0) {
        <div class="form-group">
          <modus-wc-select
            label="Work Package"
            [value]="selectedWorkPackageId()"
            [options]="workPackageOptions()"
            size="md"
            [disabled]="!canCreate()"
            (inputChange)="onWorkPackageChange($event)">
          </modus-wc-select>
        </div>
      }

      <!-- Color Preview -->
      <div class="form-group color-preview-group">
        <modus-wc-input-label label-text="Assembly Color" size="md"></modus-wc-input-label>
        <div class="color-preview">
          <div
            class="color-swatch"
            [style.background-color]="effectiveColor()">
          </div>
          <span class="color-label">{{ isEditMode() ? 'Current color' : 'Auto-assigned' }}</span>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="form-actions">
        <modus-wc-button
          variant="outlined"
          color="secondary"
          size="md"
          (buttonClick)="cancelRequested.emit()">
          {{ isEditMode() ? 'Cancel' : 'Done' }}
        </modus-wc-button>
        <modus-wc-button
          variant="filled"
          color="primary"
          size="md"
          [disabled]="!isFormValid() || loading()"
          (buttonClick)="onSubmit()">
          @if (loading()) {
            <modus-wc-icon name="sync" decorative size="md" class="spinning"></modus-wc-icon>
            {{ isEditMode() ? 'Saving...' : 'Creating...' }}
          } @else if (isEditMode()) {
            <modus-wc-icon name="save" decorative size="md"></modus-wc-icon>
            Save Changes
          } @else {
            <modus-wc-icon name="add" decorative size="md"></modus-wc-icon>
            Create & Continue
          }
        </modus-wc-button>
      </div>
    </div>
  `,
  styleUrl: './assembly-form.component.scss',
})
export class AssemblyFormComponent implements OnInit {
  // Inputs
  readonly selectedCount = input<number>(0);
  readonly selectedElementIds = input<string[]>([]);
  readonly loosePartToWpMap = input<Record<string, string>>({});
  readonly workPackages = input<IFabItem[]>([]);
  readonly allAssemblies = input<IFabItem[]>([]);
  readonly nextColor = input<string>('#0063a3');
  readonly loading = input<boolean>(false);
  readonly suggestedName = input<string>('');
  /** When set, the form is in edit mode — pre-populates and uses "Save" instead of "Create" */
  readonly editingAssembly = input<IFabItem | null>(null);

  // Outputs
  readonly formSubmitted = output<AssemblyFormData>();
  readonly cancelRequested = output<void>();
  readonly formChanged = output<AssemblyFormData>();

  // Form state signals (replacing FormGroup for simplicity)
  readonly selectedDomain = signal<DomainType>(DomainType.Pipe);
  readonly selectedWorkPackageId = signal<string>('');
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

  readonly isFormValid = computed(
    () => this.prefix().trim().length > 0 && this.numberSuffix().trim().length > 0 && this.numberValue() >= 1 && this.canCreate()
  );

  /** Resolved color for display: editing assembly's color in edit mode, nextColor in create mode */
  readonly effectiveColor = computed(() => {
    const editing = this.editingAssembly();
    if (editing?.assemblyColor) {
      return editing.assemblyColor;
    }
    return this.nextColor();
  });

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
  readonly isAutoAssignedWp = computed(() =>
    !this.userSetWorkPackage && this.selectedWorkPackageId() !== ''
  );

  /** Options array for the work package modus-wc-select */
  readonly workPackageOptions = computed(() => {
    const autoId = this.isAutoAssignedWp() ? this.selectedWorkPackageId() : null;
    const opts: { label: string; value: string }[] = [{ label: 'None', value: '' }];
    for (const wp of this.workPackages()) {
      const label = wp.id === autoId ? `${wp.name} (auto-assigned)` : wp.name;
      opts.push({ label, value: wp.id });
    }
    return opts;
  });

  // Domain options
  readonly domainOptions = [
    { value: DomainType.Pipe, label: 'Piping', icon: 'raindrop' },
    { value: DomainType.Duct, label: 'Ductwork', icon: 'wind' },
    { value: DomainType.Electrical, label: 'Electrical', icon: 'bolt' },
  ];

  /** Tracks whether the user manually picked a WP — don't override their choice */
  private userSetWorkPackage = false;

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
        // No elements or no WP data — clear the auto-selection
        if (!this.userSetWorkPackage) {
          this.selectedWorkPackageId.set('');
        }
        return;
      }

      // Find which WPs the selected elements belong to
      const wpIds = new Set<string>();
      for (const eid of elementIds) {
        const wpId = wpMap[eid];
        if (wpId) wpIds.add(wpId);
      }

      if (wpIds.size === 1) {
        // All matching elements belong to the same WP — auto-select it
        this.selectedWorkPackageId.set([...wpIds][0]);
      } else if (wpIds.size === 0) {
        this.selectedWorkPackageId.set('');
      }
      // If multiple WPs, leave it unchanged (user will see the warning from the tab)
    });
  }

  /** Whether we are in edit mode (editing an existing assembly) */
  readonly isEditMode = computed(() => this.editingAssembly() !== null);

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

  onPrefixInputChange(event: any): void {
    // inputChange from modus-wc-autocomplete: extract current text value
    const value = event?.detail?.target?.value ?? event?.target?.value ?? '';
    this.prefix.set(value);
    this.userSetNumber = false; // reset so auto-increment kicks in
  }

  onPrefixItemSelect(event: any): void {
    // itemSelect from modus-wc-autocomplete: { label, value, ... }
    const item = event?.detail ?? event;
    const value = item?.value ?? item?.label ?? '';
    this.prefix.set(value);
    this.userSetNumber = false; // trigger auto-increment for this prefix
  }

  // ============================================
  // NUMBER HANDLER (modus-wc-text-input)
  // ============================================

  onNumberChange(event: any): void {
    const raw = event?.target?.value ?? event?.detail?.target?.value ?? '';
    this.numberSuffix.set(raw);
    this.userSetNumber = true;
  }

  // ============================================
  // FORM HANDLERS
  // ============================================

  onDomainSelect(domain: DomainType): void {
    this.selectedDomain.set(domain);
  }

  onWorkPackageChange(event: any): void {
    const value = event?.target?.value ?? event?.detail?.target?.value ?? '';
    this.selectedWorkPackageId.set(value || '');
    this.userSetWorkPackage = true; // user explicitly chose — don't override
  }

  onSubmit(): void {
    if (this.isFormValid()) {
      const data: AssemblyFormData = {
        name: this.assembledName(),
        domain: this.selectedDomain(),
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
    this.selectedDomain.set(DomainType.Pipe);
    this.selectedWorkPackageId.set('');
    this.selectedColor.set(null);
    // Keep prefix, reset number suffix to auto
    this.numberSuffix.set('001');
    this.userSetNumber = false;
    this.userSetWorkPackage = false;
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
