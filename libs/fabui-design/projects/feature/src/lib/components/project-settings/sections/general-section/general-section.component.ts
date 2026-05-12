import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import {
  ModusWcBadgeComponent,
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcSelectComponent,
  ModusWcTextareaComponent,
  ModusWcDateComponent,
  ModusWcInputLabelComponent,
  ModusWcIconComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  extractModusValue,
  extractModusDateValue,
  ModusWcDateFormatPipe,
  generateInitials,
} from '@hcworkspace/fabui-design/shared/util';
import { ProjectStatus } from '@hcworkspace/fabui-design/shared/data-access';

interface GeneralFormData {
  name: string;
  prefix: string;
  sequence: string;
  suffix: string;
  startDate: string;
  estimatedCompletion: string;
  projectType: string;
  status: string;
  generalContractor: string;
  description: string;
  projectPhoto?: string;
  color?: string;
}

interface SelectOption {
  value: string;
  label: string;
}

interface SavedContact {
  name: string;
  email?: string;
  roles: ('gc' | 'pm' | 'foreman' | 'architect' | 'cm' | 'superintendent' | 'engineer')[];
  lastUsed: number;
  initials?: string;
}

@Component({
  selector: 'fabui-general-section',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ModusWcBadgeComponent,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcTextareaComponent,
    ModusWcSelectComponent,
    ModusWcDateComponent,
    ModusWcDateFormatPipe,
    ModusWcInputLabelComponent,
    ModusWcIconComponent,
  ],
  templateUrl: './general-section.component.html',
  styleUrl: '../../project-settings.component.scss', // Shared stylesheet
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeneralSectionComponent implements OnInit {
  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);

  // Date picker config based on browser locale (navigator.language)
  // US locale uses mm/dd/yyyy and others use dd/mm/yyyy
  private readonly isUSLocale = typeof navigator !== 'undefined' && navigator.language?.startsWith('en-US');
  readonly datePickerFormat = signal<
    'dd-mm-yyyy' | 'dd/mm/yyyy' | 'mm-dd-yyyy' | 'mm/dd/yyyy' | 'yyyy-mm-dd' | 'yyyy/mm/dd'
  >(this.isUSLocale ? 'mm/dd/yyyy' : 'dd/mm/yyyy');

  // Pipe instance for converting between picker format and ISO
  private modusWcDateFormatPipe = new ModusWcDateFormatPipe();

  // Inputs from parent
  readonly initialData = input<Partial<GeneralFormData> | null>(null);
  readonly projectColors = input.required<string[]>();
  readonly projectTypeOptions = input.required<SelectOption[]>();
  readonly statusOptions = input.required<SelectOption[]>();
  readonly savedContacts = input<SavedContact[]>([]);
  readonly validationErrors = input<Record<string, string>>({});

  // Outputs to parent
  readonly valueChange = output<Partial<GeneralFormData>>();
  readonly validityChange = output<boolean>();
  readonly photoSelected = output<string>(); // Emit photo URL
  readonly colorSelected = output<string>(); // Emit selected color
  readonly gcFocus = output<void>(); // Emit when GC field is focused
  readonly gcBlur = output<void>(); // Emit when GC field is blurred
  readonly gcContactSelected = output<string>(); // Emit when contact is selected
  readonly gcInputChange = output<string>(); // Emit when GC input changes (for filtering)

  // Local UI state
  readonly showGCDropdown = input<boolean>(false);

  // Reactive Form
  readonly form = this.fb.group({
    name: ['', Validators.required],
    prefix: [''],
    sequence: ['', Validators.required],
    suffix: [''],
    startDate: [''],
    estimatedCompletion: [''],
    projectType: [''],
    status: [ProjectStatus.Active as string, Validators.required],
    generalContractor: ['', Validators.required],
    description: [''],
    projectPhoto: [''],
    color: [''],
  });

  // Computed project number
  readonly projectNumber = computed(() => {
    const prefix = this.form.get('prefix')?.value || '';
    const sequence = this.form.get('sequence')?.value || '';
    const suffix = this.form.get('suffix')?.value || '';
    const parts = [prefix, sequence, suffix].filter((part) => part.trim() !== '');
    return parts.length > 0 ? parts.join('-') : '';
  });

  // Filtered contacts for General Contractor autocomplete
  readonly filteredContacts = computed(() => {
    const contacts = this.savedContacts();
    const gcValue = this.form.get('generalContractor')?.value?.toLowerCase() || '';
    if (!gcValue) return contacts.filter((c) => c.roles.includes('gc'));
    return contacts.filter(
      (c) => c.name.toLowerCase().includes(gcValue) && (gcValue.length > 0 || c.roles.includes('gc'))
    );
  });

  private normalizeBasicsStatus(raw: string | undefined): ProjectStatus {
    const s = raw?.trim() ?? '';
    if (!s) {
      return ProjectStatus.Active;
    }
    if (s === ProjectStatus.Planning || s === 'pending' || s === 'planning') {
      return ProjectStatus.Active;
    }
    return s as ProjectStatus;
  }

  constructor() {
    // Initialize with data if provided
    effect(() => {
      const data = this.initialData();
      if (data) {
        this.form.patchValue({
          name: data.name || '',
          prefix: data.prefix || '',
          sequence: data.sequence || '',
          suffix: data.suffix || '',
          startDate: data.startDate || '',
          estimatedCompletion: data.estimatedCompletion || '',
          projectType: data.projectType || '',
          status: this.normalizeBasicsStatus(data.status) as string,
          generalContractor: data.generalContractor || '',
          description: data.description || '',
          projectPhoto: data.projectPhoto || '',
          color: data.color || '',
        });
      }
    });

    // Emit value changes to parent
    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((values) => {
      this.valueChange.emit(values as Partial<GeneralFormData>);
    });

    // Emit validity changes to parent
    this.form.statusChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.validityChange.emit(this.form.valid);
    });
  }

  ngOnInit(): void {
    // Initialize form with data if available
    const data = this.initialData();
    if (data) {
      this.form.patchValue({
        name: data.name || '',
        prefix: data.prefix || '',
        sequence: data.sequence || '',
        suffix: data.suffix || '',
        startDate: data.startDate || '',
        estimatedCompletion: data.estimatedCompletion || '',
        projectType: data.projectType || '',
        status: this.normalizeBasicsStatus(data.status) as string,
        generalContractor: data.generalContractor || '',
        description: data.description || '',
        projectPhoto: data.projectPhoto || '',
        color: data.color || '',
      });
    }
  }

  // Modus Bridge Pattern handlers
  onNameChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.form.get('name')?.setValue(value);
  }

  onPrefixChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.form.get('prefix')?.setValue(value);
  }

  onSequenceChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.form.get('sequence')?.setValue(value);
  }

  onSuffixChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.form.get('suffix')?.setValue(value);
  }

  onStartDateChange(event: CustomEvent<string> | Event): void {
    const pickerValue = extractModusDateValue(event);
    const isoValue = this.modusWcDateFormatPipe.transform(pickerValue, this.datePickerFormat(), 'iso8601');
    this.form.get('startDate')?.setValue(isoValue || '');
  }

  onEndDateChange(event: CustomEvent<string> | Event): void {
    const pickerValue = extractModusDateValue(event);
    const isoValue = this.modusWcDateFormatPipe.transform(pickerValue, this.datePickerFormat(), 'iso8601');
    this.form.get('estimatedCompletion')?.setValue(isoValue || '');
  }

  onProjectTypeChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.form.get('projectType')?.setValue(value);
  }

  onStatusChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.form.get('status')?.setValue(value as string);
  }

  onGeneralContractorChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.form.get('generalContractor')?.setValue(value);
    this.gcInputChange.emit(value);
  }

  onDescriptionChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.form.get('description')?.setValue(value);
  }

  // Photo upload handler
  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        const photoUrl = e.target?.result as string;
        this.form.get('projectPhoto')?.setValue(photoUrl);
        this.photoSelected.emit(photoUrl);
      };
      reader.readAsDataURL(file);
    }
  }

  // Color selection handler
  onColorSelect(color: string): void {
    this.form.get('color')?.setValue(color);
    this.colorSelected.emit(color);
  }

  // Contact selection handler
  onContactSelect(contactName: string): void {
    this.form.get('generalContractor')?.setValue(contactName);
    this.gcContactSelected.emit(contactName);
  }

  // Focus/blur handlers for General Contractor dropdown
  onGCFocus(): void {
    this.gcFocus.emit();
  }

  onGCBlur(): void {
    this.gcBlur.emit();
  }

  generateInitials = generateInitials;
}
