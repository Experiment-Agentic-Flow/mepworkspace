import { ChangeDetectionStrategy, Component, input, output, OnInit, inject, DestroyRef, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ModusWcBadgeComponent, ModusWcTextInputComponent, ModusWcSelectComponent, ModusWcTextareaComponent, ModusWcDateComponent, ModusWcInputLabelComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { ModusWcDateFormatPipe } from '@hcworkspace/fabui-design/shared/util';

export interface BasicsFormData {
  name: string;
  prefix?: string;
  sequence: string;
  suffix?: string;
  startDate?: string;
  estimatedCompletion?: string;
  projectType: string;
  description?: string;
}

interface SavedContact {
  name: string;
  email?: string;
  roles: ('gc' | 'pm' | 'foreman' | 'superintendent')[];
  lastUsed: number;
  initials?: string;
}

@Component({
  selector: 'fabui-wizard-step2-basics',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ModusWcBadgeComponent,
    ModusWcTextInputComponent,
    ModusWcSelectComponent,
    ModusWcTextareaComponent,
    ModusWcDateComponent,
    ModusWcDateFormatPipe,
    ModusWcInputLabelComponent,
    ModusWcIconComponent,
  ],
  templateUrl: './step2-basics.component.html',
  styleUrl: '../create-project-wizard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step2BasicsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);

  // Inputs
  readonly initialData = input<Partial<BasicsFormData> | null>(null);
  readonly projectColorPalette = input<string[]>([]);
  readonly projectColor = input<string>('');
  readonly projectPhoto = input<string | undefined>(undefined);
  readonly savedContacts = input<SavedContact[]>([]);
  readonly projectTypeOptions = input<Array<{ value: string; label: string }>>([]);
  readonly validationErrors = input<Record<string, string>>({});

  // Outputs
  readonly valueChange = output<BasicsFormData>();
  readonly validityChange = output<boolean>();
  readonly colorChange = output<string>();
  readonly photoChange = output<string | undefined>();
  readonly generalContractorChange = output<string>();

  // Local state
  readonly showGCDropdown = signal(false);
  readonly generalContractor = signal<string>('');

  // Date picker config based on browser locale (navigator.language)
  // US locale uses mm/dd/yyyy and others use dd/mm/yyyy
  private readonly isUSLocale = typeof navigator !== 'undefined' && navigator.language?.startsWith('en-US');
  readonly datePickerFormat = signal<'dd-mm-yyyy' | 'dd/mm/yyyy' | 'mm-dd-yyyy' | 'mm/dd/yyyy' | 'yyyy-mm-dd' | 'yyyy/mm/dd'>(
    this.isUSLocale ? 'mm/dd/yyyy' : 'dd/mm/yyyy'
  );
  
  // Pipe instance for converting between picker format and ISO
  private modusWcDateFormatPipe = new ModusWcDateFormatPipe();

  // Reactive Form
  readonly form = this.fb.group({
    name: ['', Validators.required],
    prefix: [''],
    sequence: ['', Validators.required],
    suffix: [''],
    startDate: ['', Validators.required],
    estimatedCompletion: ['', Validators.required],
    projectType: ['', Validators.required],
    description: [''],
  });

  // Computed
  readonly projectNumber = computed(() => {
    const prefix = this.form.get('prefix')?.value || '';
    const sequence = this.form.get('sequence')?.value || '';
    const suffix = this.form.get('suffix')?.value || '';
    const parts = [prefix, sequence, suffix].filter(part => part.trim() !== '');
    return parts.length > 0 ? parts.join('-') : '';
  });

  readonly filteredContacts = computed(() => {
    const searchTerm = this.generalContractor().toLowerCase();
    if (!searchTerm) {
      return this.savedContacts().slice(0, 5); // Show top 5 when no search
    }
    return this.savedContacts().filter(contact =>
      contact.name.toLowerCase().includes(searchTerm) ||
      (contact.email && contact.email.toLowerCase().includes(searchTerm))
    ).slice(0, 5);
  });

  ngOnInit(): void {
    // Emit value changes to parent
    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(values => {
        this.emitFormData(values);
      });

    // Emit validity changes to parent
    this.form.statusChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.validityChange.emit(this.form.valid);
      });

    // Initialize with data if provided
    if (this.initialData()) {
      const data = this.initialData()!;
      // Don't use empty strings for dates - they should remain empty for validation
      this.form.patchValue({
        name: data.name || '',
        prefix: data.prefix || '',
        sequence: data.sequence || '',
        suffix: data.suffix || '',
        startDate: data.startDate || '', // Empty string is falsy for required validation
        estimatedCompletion: data.estimatedCompletion || '',
        projectType: data.projectType || '',
        description: data.description || '',
      }, { emitEvent: true }); // Ensure events are emitted
    }
    
    // Always emit initial state (whether we have data or not)
    // This ensures parent knows the current validity
    this.emitFormData(this.form.value);
    this.validityChange.emit(this.form.valid);
  }

  private emitFormData(values: typeof this.form.value): void {
    const formData: BasicsFormData = {
      name: values.name || '',
      prefix: values.prefix ?? undefined,
      sequence: values.sequence || '',
      suffix: values.suffix ?? undefined,
      startDate: values.startDate ?? undefined,
      estimatedCompletion: values.estimatedCompletion ?? undefined,
      projectType: values.projectType || '',
      description: values.description ?? undefined,
    };
    this.valueChange.emit(formData);
  }

  // Methods
  // Extract value from inputChange event
  // Modus 2.0 inputChange: event.target is the modus-wc-* element with .value property
  private extractValue(event: any): string {
    return event?.target?.value ?? '';
  }

  onNameChange(event: any): void {
    const value = this.extractValue(event);
    this.form.patchValue({ name: value });
  }

  onPrefixChange(event: any): void {
    const value = this.extractValue(event);
    this.form.patchValue({ prefix: value });
  }

  onSequenceChange(event: any): void {
    const value = this.extractValue(event);
    this.form.patchValue({ sequence: value });
  }

  onSuffixChange(event: any): void {
    const value = this.extractValue(event);
    this.form.patchValue({ suffix: value });
  }

  onStartDateChange(event: any): void {
    // Modus 2.0 date picker returns value in event.target.value or event.detail
    const pickerValue = event?.target?.value ?? event?.detail?.target?.value ?? event?.detail ?? '';
    // Convert from picker format to ISO using the pipe
    const isoValue = this.modusWcDateFormatPipe.transform(pickerValue, this.datePickerFormat(), 'iso8601');
    this.form.patchValue({ startDate: isoValue || '' });
  }

  onEndDateChange(event: any): void {
    // Modus 2.0 date picker returns value in event.target.value or event.detail
    const pickerValue = event?.target?.value ?? event?.detail?.target?.value ?? event?.detail ?? '';
    // Convert from picker format to ISO using the pipe
    const isoValue = this.modusWcDateFormatPipe.transform(pickerValue, this.datePickerFormat(), 'iso8601');
    this.form.patchValue({ estimatedCompletion: isoValue || '' });
  }

  onProjectTypeChange(event: any): void {
    const value = this.extractValue(event);
    this.form.patchValue({ projectType: value });
  }

  onDescriptionChange(event: any): void {
    const value = this.extractValue(event);
    this.form.patchValue({ description: value });
  }

  selectColor(color: string): void {
    this.colorChange.emit(color);
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        this.photoChange.emit(result);
      };
      reader.readAsDataURL(file);
    }
  }

  onGeneralContractorInput(event: any): void {
    const value = this.extractValue(event);
    this.generalContractor.set(value);
    this.showGCDropdown.set(true);
    this.generalContractorChange.emit(value);
  }

  onGeneralContractorFocus(): void {
    this.showGCDropdown.set(true);
  }

  onGeneralContractorBlur(): void {
    // Delay to allow click on dropdown item
    setTimeout(() => {
      this.showGCDropdown.set(false);
    }, 200);
  }

  selectContact(name: string): void {
    this.generalContractor.set(name);
    this.showGCDropdown.set(false);
    this.generalContractorChange.emit(name);
  }

  getColorName(color: string): string {
    // Simple color name mapping - can be enhanced
    const colorMap: Record<string, string> = {
      '#E6194B': 'Red',
      '#3CB44B': 'Green',
      '#FFE119': 'Yellow',
      '#4363D8': 'Blue',
      '#F58231': 'Orange',
      '#911EB4': 'Purple',
    };
    return colorMap[color] || 'Color';
  }
}
