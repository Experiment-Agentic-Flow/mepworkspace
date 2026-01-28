import { Component, input, output, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModusWcButtonComponent, ModusWcTextInputComponent, ModusWcSelectComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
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
    ModusWcIconComponent
  ],
  template: `
    <div class="assembly-form" [class.disabled]="!canCreate()">
      <!-- Assembly Name -->
      <div class="form-group">
        <label for="assembly-name">Assembly Name <span class="required">*</span></label>
        <modus-wc-text-input
          id="assembly-name"
          [value]="form.get('name')?.value"
          placeholder="Enter assembly name"
          [disabled]="!canCreate()"
          (inputChange)="onNameChange($event)">
        </modus-wc-text-input>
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
            [style.background-color]="form.get('color')?.value || nextColor()">
          </div>
          <span class="color-label">Auto-assigned</span>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="form-actions">
        <modus-wc-button
          variant="outlined"
          color="secondary"
          size="sm"
          (buttonClick)="cancelRequested.emit()">
          Cancel
        </modus-wc-button>
        <modus-wc-button
          variant="filled"
          color="primary"
          size="sm"
          [disabled]="!isValid() || loading()"
          (buttonClick)="onSubmit()">
          @if (loading()) {
            <modus-wc-icon name="sync" decorative size="sm" class="spinning"></modus-wc-icon>
            Creating...
          } @else {
            <modus-wc-icon name="check" decorative size="sm"></modus-wc-icon>
            Create Assembly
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
  readonly nextColor = input<string>('#0063a3');
  readonly loading = input<boolean>(false);
  readonly suggestedName = input<string>('');

  // Outputs
  readonly formSubmitted = output<AssemblyFormData>();
  readonly cancelRequested = output<void>();
  readonly formChanged = output<AssemblyFormData>();

  // Form
  readonly form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    domain: [DomainType.Pipe],
    workPackageId: [null],
    color: [null]
  });

  // Domain options (using valid Modus icon names)
  readonly domainOptions = [
    { value: DomainType.Pipe, label: 'Piping', icon: 'raindrop' },
    { value: DomainType.Duct, label: 'Ductwork', icon: 'wind' },
    { value: DomainType.Electrical, label: 'Electrical', icon: 'bolt' }
  ];

  // Computed
  readonly canCreate = computed(() => this.selectedCount() > 0);
  readonly isValid = computed(() => this.form.valid && this.canCreate());

  constructor() {
    // Subscribe to form changes
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(value => {
      this.formChanged.emit(value);
    });
  }

  ngOnInit(): void {
    // Set suggested name if provided
    const suggested = this.suggestedName();
    if (suggested) {
      this.form.patchValue({ name: suggested });
    }
  }

  onNameChange(event: any): void {
    const value = typeof event === 'string' 
      ? event 
      : (event.target?.value ?? event.detail?.value ?? event.detail ?? '');
    this.form.patchValue({ name: value });
  }

  onDomainSelect(domain: DomainType): void {
    this.form.patchValue({ domain });
  }

  onWorkPackageChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const value = target.value || null;
    this.form.patchValue({ workPackageId: value });
  }

  onSubmit(): void {
    if (this.isValid()) {
      this.formSubmitted.emit(this.form.value);
    }
  }

  reset(): void {
    this.form.reset({
      name: '',
      domain: DomainType.Pipe,
      workPackageId: null,
      color: null
    });
  }
}
