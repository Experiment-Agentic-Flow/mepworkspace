import { ChangeDetectionStrategy, Component, input, output, OnInit, inject, DestroyRef, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ModusWcTextInput,
  ModusWcSelect,
  ModusWcDate,
  ModusWcTextarea,
} from '@trimble-oss/moduswebcomponents-angular';
import { ModusWcDateFormatPipe } from '@hcworkspace/fabui/shared/util';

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
    ModusWcTextInput,
    ModusWcSelect,
    ModusWcDate,
    ModusWcTextarea,
    ModusWcDateFormatPipe,
  ],
  providers: [ModusWcDateFormatPipe],
  templateUrl: './step2-basics.component.html',
  styleUrl: '../create-project-wizard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step2BasicsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);
  private modusWcDateFormatPipe = inject(ModusWcDateFormatPipe);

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
    // Initialize with data if provided
    if (this.initialData()) {
      const data = this.initialData()!;
      this.form.patchValue({
        name: data.name || '',
        prefix: data.prefix || '',
        sequence: data.sequence || '',
        suffix: data.suffix || '',
        startDate: data.startDate || '',
        estimatedCompletion: data.estimatedCompletion || '',
        projectType: data.projectType || '',
        description: data.description || '',
      });
    }

    // Emit value changes to parent
    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(values => {
        const formData: BasicsFormData = {
          name: values.name || '',
          prefix: values.prefix,
          sequence: values.sequence || '',
          suffix: values.suffix,
          startDate: values.startDate,
          estimatedCompletion: values.estimatedCompletion,
          projectType: values.projectType || '',
          description: values.description,
        };
        this.valueChange.emit(formData);
      });

    // Emit validity changes to parent
    this.form.statusChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.validityChange.emit(this.form.valid);
      });
  }

  // Methods
  onNameChange(event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? '';
    this.form.patchValue({ name: value });
  }

  onPrefixChange(event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? '';
    this.form.patchValue({ prefix: value });
  }

  onSequenceChange(event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? '';
    this.form.patchValue({ sequence: value });
  }

  onSuffixChange(event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? '';
    this.form.patchValue({ suffix: value });
  }

  onStartDateChange(event: any): void {
    // Modus date component returns value in YYYY-MM-DD format (ISO)
    const value: string = event.detail?.target?.value ?? event.target?.value ?? '';
    this.form.patchValue({ startDate: value || '' });
  }

  onEndDateChange(event: any): void {
    // Modus date component returns value in YYYY-MM-DD format (ISO)
    const value: string = event.detail?.target?.value ?? event.target?.value ?? '';
    this.form.patchValue({ estimatedCompletion: value || '' });
  }

  onProjectTypeChange(event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    this.form.patchValue({ projectType: value });
  }

  onDescriptionChange(event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? '';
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
    const value = event.detail?.target?.value ?? event.target?.value ?? '';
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
