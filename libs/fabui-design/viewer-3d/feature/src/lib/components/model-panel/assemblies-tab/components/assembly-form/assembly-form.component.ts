import { Component, input, output, signal, computed, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModusWcButtonComponent, ModusWcTextInputComponent, ModusWcSelectComponent, ModusWcIconComponent, ModusWcChipComponent } from '@hcworkspace/fabui-design/ui-components';
import { DomainType, IFabItem } from '@hcworkspace/fabui-design/shared/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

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
    ReactiveFormsModule,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcSelectComponent,
    ModusWcIconComponent,
    ModusWcChipComponent
  ],
  template: `
    <div class="assembly-form" [class.disabled]="!canCreate()">
      <!-- Assembly Name: Prefix + Number -->
      <div class="form-group">
        <label>Assembly Name <span class="required">*</span></label>
        <div class="name-row">
          <div class="prefix-field">
            <span class="field-label">Prefix</span>
            <div class="input-wrapper" (focusout)="onPrefixBlur($event)">
              <input
                type="text"
                class="name-input"
                [value]="prefix()"
                placeholder="e.g. L7A2HW"
                autocomplete="off"
                [disabled]="!canCreate()"
                (input)="onPrefixChange($event)"
                (focus)="onPrefixFocus()"
              />
              @if (prefix()) {
                <button class="clear-btn" (mousedown)="$event.preventDefault()" (click)="clearPrefix()" type="button">
                  <modus-wc-icon name="close" decorative size="xs"></modus-wc-icon>
                </button>
              }
              @if (showPrefixDropdown() && filteredPrefixSuggestions().length > 0) {
                <ul class="prefix-dropdown">
                  @for (suggestion of filteredPrefixSuggestions(); track suggestion) {
                    <li class="prefix-option" (mousedown)="selectPrefix(suggestion)">
                      {{ suggestion }}
                    </li>
                  }
                </ul>
              }
            </div>
          </div>
          
          <div class="number-field">
            <span class="field-label">Number</span>
            <div class="number-input-wrapper">
              <button
                class="number-btn"
                type="button"
                [disabled]="!canCreate() || numberValue() <= 1"
                (click)="decrementNumber()">
                <modus-wc-icon name="remove" decorative size="sm"></modus-wc-icon>
              </button>
              <input
                type="text"
                class="number-input"
                [value]="numberDisplay()"
                placeholder="Number"
                [disabled]="!canCreate()"
                (input)="onNumberChange($event)"
              />
              <button
                class="number-btn"
                type="button"
                [disabled]="!canCreate()"
                (click)="incrementNumber()">
                <modus-wc-icon name="add" decorative size="sm"></modus-wc-icon>
              </button>
            </div>
          </div>
        </div>
        <!-- Preview of full name -->
        @if (prefix() && numberDisplay()) {
          <div class="name-preview">
            <modus-wc-chip
              [label]="assembledName()"
              variant="outline"
              size="sm">
              <modus-wc-icon name="label" decorative size="xs"></modus-wc-icon>
            </modus-wc-chip>
          </div>
        }
      </div>

      <!-- Domain Selection -->
      <div class="form-group">
        <label>Domain</label>
        <div class="domain-buttons">
          @for (option of domainOptions; track option.value) {
            <button
              type="button"
              class="domain-btn"
              [class.active]="form.get('domain')?.value === option.value"
              [disabled]="!canCreate()"
              (click)="onDomainSelect(option.value)">
              <modus-wc-icon [name]="option.icon" decorative size="sm"></modus-wc-icon>
              {{ option.label }}
            </button>
          }
        </div>
      </div>

      <!-- Work Package (Optional) -->
      @if (workPackages().length > 0) {
        <div class="form-group">
          <label for="work-package">Work Package <span class="optional">(optional)</span></label>
          <div class="select-wrapper">
            <select
              id="work-package"
              class="work-package-select"
              [disabled]="!canCreate()"
              (change)="onWorkPackageChange($event)">
              <option value="">None</option>
              @for (wp of workPackages(); track wp.id) {
                <option [value]="wp.id">{{ wp.name }}</option>
              }
            </select>
            <modus-wc-icon name="expand_more" decorative size="sm" class="select-icon"></modus-wc-icon>
          </div>
        </div>
      }

      <!-- Color Preview -->
      <div class="form-group color-preview-group">
        <label>Assembly Color</label>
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
          size="sm"
          (buttonClick)="cancelRequested.emit()">
          {{ isEditMode() ? 'Cancel' : 'Done' }}
        </modus-wc-button>
        <modus-wc-button
          variant="filled"
          color="primary"
          size="sm"
          [disabled]="!isFormValid() || loading()"
          (buttonClick)="onSubmit()">
          @if (loading()) {
            <modus-wc-icon name="sync" decorative size="sm" class="spinning"></modus-wc-icon>
            {{ isEditMode() ? 'Saving...' : 'Creating...' }}
          } @else if (isEditMode()) {
            <modus-wc-icon name="save" decorative size="sm"></modus-wc-icon>
            Save Changes
          } @else {
            <modus-wc-icon name="add" decorative size="sm"></modus-wc-icon>
            Create & Continue
          }
        </modus-wc-button>
      </div>
    </div>
  `,
  styleUrl: './assembly-form.component.scss'
})
export class AssemblyFormComponent implements OnInit {
  private fb = new FormBuilder();

  // Inputs
  readonly selectedCount = input<number>(0);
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

  // Form (domain, workPackageId, color — name is built from prefix+number)
  readonly form: FormGroup = this.fb.group({
    domain: [DomainType.Pipe],
    workPackageId: [null],
    color: [null]
  });

  // Prefix + number state
  readonly prefix = signal('');
  readonly numberValue = signal(1);
  readonly paddingLength = signal(3); // zero-pad to 3 digits by default
  private userSetNumber = false; // tracks if user manually typed a number

  // Autocomplete state
  readonly showPrefixDropdown = signal(false);
  readonly prefixInputFocused = signal(false);

  // Computed
  readonly canCreate = computed(() => this.selectedCount() > 0);

  readonly numberDisplay = computed(() => {
    const num = this.numberValue();
    const pad = this.paddingLength();
    return String(num).padStart(pad, '0');
  });

  readonly assembledName = computed(() => {
    const p = this.prefix().trim();
    const n = this.numberDisplay();
    if (!p) return '';
    return `${p}-${n}`;
  });

  readonly isFormValid = computed(() =>
    this.prefix().trim().length > 0 && this.numberValue() >= 1 && this.canCreate()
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

  /** Filter suggestions based on current prefix input */
  readonly filteredPrefixSuggestions = computed(() => {
    const current = this.prefix().trim().toLowerCase();
    const all = this.existingPrefixes();
    if (!current) return all; // show all if input is empty
    return all.filter(p => p.toLowerCase().includes(current) && p.toLowerCase() !== current);
  });

  // Domain options
  readonly domainOptions = [
    { value: DomainType.Pipe, label: 'Piping', icon: 'raindrop' },
    { value: DomainType.Duct, label: 'Ductwork', icon: 'wind' },
    { value: DomainType.Electrical, label: 'Electrical', icon: 'bolt' }
  ];

  constructor() {
    // When prefix changes and user hasn't manually set the number,
    // auto-suggest the next number based on existing assemblies
    effect(() => {
      const p = this.prefix();
      const assemblies = this.allAssemblies();
      if (!this.userSetNumber && p.trim()) {
        const next = this.getNextNumberForPrefix(p.trim(), assemblies);
        this.numberValue.set(next);
      }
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
        this.form.patchValue({ color: editing.assemblyColor });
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

  /** Parse a name like "CW-003" into prefix and number, then set signals */
  private initFromAssemblyName(name: string): void {
    if (!name) return;
    const dashIdx = name.lastIndexOf('-');
    if (dashIdx > 0) {
      this.prefix.set(name.substring(0, dashIdx));
      const numPart = parseInt(name.substring(dashIdx + 1), 10);
      if (!isNaN(numPart)) {
        this.numberValue.set(numPart);
        // Preserve the original padding length
        const numStr = name.substring(dashIdx + 1);
        this.paddingLength.set(Math.max(numStr.length, 3));
      }
    } else {
      this.prefix.set(name);
    }
  }

  // ============================================
  // PREFIX + NUMBER HANDLERS
  // ============================================

  onPrefixChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.prefix.set(value);
    this.showPrefixDropdown.set(true);
    this.userSetNumber = false; // reset so auto-increment kicks in
  }

  onPrefixFocus(): void {
    this.prefixInputFocused.set(true);
    this.showPrefixDropdown.set(true);
  }

  onPrefixBlur(event: FocusEvent): void {
    // Only close if focus leaves the entire input-wrapper (not moving to dropdown)
    const wrapper = (event.currentTarget as HTMLElement);
    const relatedTarget = event.relatedTarget as HTMLElement | null;
    if (!relatedTarget || !wrapper.contains(relatedTarget)) {
      this.prefixInputFocused.set(false);
      this.showPrefixDropdown.set(false);
    }
  }

  selectPrefix(value: string): void {
    this.prefix.set(value);
    this.showPrefixDropdown.set(false);
    this.userSetNumber = false; // trigger auto-increment for this prefix
  }

  clearPrefix(): void {
    this.prefix.set('');
    this.numberValue.set(1);
    this.userSetNumber = false;
    this.showPrefixDropdown.set(false);
  }

  onNumberChange(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    const parsed = parseInt(raw, 10);
    if (!isNaN(parsed) && parsed >= 0) {
      this.numberValue.set(parsed);
      this.userSetNumber = true;
      // Detect padding from user input (e.g. "003" => pad=3)
      if (raw.startsWith('0') && raw.length > 1) {
        this.paddingLength.set(Math.max(raw.length, 3));
      }
    } else if (raw === '') {
      this.numberValue.set(0);
      this.userSetNumber = true;
    }
  }

  incrementNumber(): void {
    this.numberValue.update(v => v + 1);
    this.userSetNumber = true;
  }

  decrementNumber(): void {
    this.numberValue.update(v => Math.max(1, v - 1));
    this.userSetNumber = true;
  }

  // ============================================
  // FORM HANDLERS
  // ============================================

  onDomainSelect(domain: DomainType): void {
    this.form.patchValue({ domain });
  }

  onWorkPackageChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const value = target.value || null;
    this.form.patchValue({ workPackageId: value });
  }

  onSubmit(): void {
    if (this.isFormValid()) {
      const data: AssemblyFormData = {
        name: this.assembledName(),
        domain: this.form.value.domain,
        workPackageId: this.form.value.workPackageId,
        color: this.form.value.color,
      };
      this.formSubmitted.emit(data);

      if (!this.isEditMode()) {
        // Auto-bump number for next assembly (Create & Continue)
        this.numberValue.update(v => v + 1);
        this.userSetNumber = true; // keep the bumped number
      }
    }
  }

  reset(): void {
    this.form.reset({
      domain: DomainType.Pipe,
      workPackageId: null,
      color: null
    });
    // Keep prefix, reset number to auto
    this.userSetNumber = false;
  }

  // ============================================
  // AUTO-INCREMENT LOGIC
  // ============================================

  /**
   * Scan existing assemblies for names matching the prefix pattern
   * and return the next available number.
   *
   * E.g. if assemblies have "CW-001", "CW-002", "CW-005", returns 6.
   */
  private getNextNumberForPrefix(prefix: string, assemblies: IFabItem[]): number {
    const lowerPrefix = prefix.toLowerCase();
    let maxNumber = 0;

    for (const assembly of assemblies) {
      if (!assembly.name) continue;
      const name = assembly.name.toLowerCase();

      // Check if name starts with the prefix followed by a dash
      if (name.startsWith(lowerPrefix + '-')) {
        const suffix = assembly.name.substring(prefix.length + 1);
        const num = parseInt(suffix, 10);
        if (!isNaN(num) && num > maxNumber) {
          maxNumber = num;
        }
      }
    }

    return maxNumber + 1;
  }
}
