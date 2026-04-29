import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import {
  ModusWcTextInputComponent,
  ModusWcSelectComponent,
  ModusWcTextareaComponent,
  ModusWcNumberInputComponent,
  ModusWcDateComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  ModusWcDateFormatPipe,
  extractModusNumberValue,
  extractModusValue,
} from '@hcworkspace/fabui-design/shared/util';

interface SelectOption {
  value: string;
  label: string;
}

interface MoreDetailsFormData {
  description: string;
  status: string;
  priority: string;
  buildingType: string;
  primaryMaterial: string;
  materialType: string;
  budget: number;
  teamSize: number;
  estimatedCompletion: string;
  actualCompletion: string;
  customerContactPerson: string;
  customerEmail: string;
  customerPhone: string;
  shippingStreetAddress: string;
  shippingCity: string;
  shippingProvinceState: string;
  shippingPostalCode: string;
  shippingCountry: string;
  shippingContactPerson: string;
  shippingContactPhone: string;
  shippingSpecialInstructions: string;
  notes: string;
}

@Component({
  selector: 'fabui-more-details-section',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ModusWcTextInputComponent,
    ModusWcTextareaComponent,
    ModusWcSelectComponent,
    ModusWcNumberInputComponent,
    ModusWcDateComponent,
    ModusWcDateFormatPipe,
  ],
  templateUrl: './more-details-section.component.html',
  styleUrl: '../../project-settings.component.scss', // Shared stylesheet
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MoreDetailsSectionComponent implements OnInit {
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
  readonly initialData = input<Partial<MoreDetailsFormData> | null>(null);
  readonly statusOptions = input.required<SelectOption[]>();
  readonly priorityOptions = input.required<SelectOption[]>();
  readonly buildingTypeOptions = input.required<SelectOption[]>();
  readonly primaryMaterialOptions = input.required<SelectOption[]>();
  readonly materialTypeOptions = input.required<SelectOption[]>();
  readonly countryOptions = input.required<SelectOption[]>();

  // Outputs to parent
  readonly valueChange = output<Partial<MoreDetailsFormData>>();
  readonly validityChange = output<boolean>();

  // Reactive Form
  readonly form = this.fb.group({
    description: [''],
    status: [''],
    priority: [''],
    buildingType: [''],
    primaryMaterial: [''],
    materialType: [''],
    budget: [0],
    teamSize: [0],
    estimatedCompletion: [''],
    actualCompletion: [''],
    customerContactPerson: [''],
    customerEmail: [''],
    customerPhone: [''],
    shippingStreetAddress: [''],
    shippingCity: [''],
    shippingProvinceState: [''],
    shippingPostalCode: [''],
    shippingCountry: [''],
    shippingContactPerson: [''],
    shippingContactPhone: [''],
    shippingSpecialInstructions: [''],
    notes: [''],
  });

  constructor() {
    // Initialize with data if provided
    effect(() => {
      const data = this.initialData();
      if (data) {
        this.form.patchValue({
          description: data.description || '',
          status: data.status || '',
          priority: data.priority || '',
          buildingType: data.buildingType || '',
          primaryMaterial: data.primaryMaterial || '',
          materialType: data.materialType || '',
          budget: data.budget || 0,
          teamSize: data.teamSize || 0,
          estimatedCompletion: data.estimatedCompletion || '',
          actualCompletion: data.actualCompletion || '',
          customerContactPerson: data.customerContactPerson || '',
          customerEmail: data.customerEmail || '',
          customerPhone: data.customerPhone || '',
          shippingStreetAddress: data.shippingStreetAddress || '',
          shippingCity: data.shippingCity || '',
          shippingProvinceState: data.shippingProvinceState || '',
          shippingPostalCode: data.shippingPostalCode || '',
          shippingCountry: data.shippingCountry || '',
          shippingContactPerson: data.shippingContactPerson || '',
          shippingContactPhone: data.shippingContactPhone || '',
          shippingSpecialInstructions: data.shippingSpecialInstructions || '',
          notes: data.notes || '',
        });
      }
    });

    // Emit value changes to parent
    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((values) => {
      this.valueChange.emit(values as Partial<MoreDetailsFormData>);
    });

    // Emit validity changes to parent
    this.form.statusChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.validityChange.emit(this.form.valid);
    });
  }

  ngOnInit(): void {
    const data = this.initialData();
    if (data) {
      this.form.patchValue({
        description: data.description || '',
        status: data.status || '',
        priority: data.priority || '',
        buildingType: data.buildingType || '',
        primaryMaterial: data.primaryMaterial || '',
        materialType: data.materialType || '',
        budget: data.budget || 0,
        teamSize: data.teamSize || 0,
        estimatedCompletion: data.estimatedCompletion || '',
        actualCompletion: data.actualCompletion || '',
        customerContactPerson: data.customerContactPerson || '',
        customerEmail: data.customerEmail || '',
        customerPhone: data.customerPhone || '',
        shippingStreetAddress: data.shippingStreetAddress || '',
        shippingCity: data.shippingCity || '',
        shippingProvinceState: data.shippingProvinceState || '',
        shippingPostalCode: data.shippingPostalCode || '',
        shippingCountry: data.shippingCountry || '',
        shippingContactPerson: data.shippingContactPerson || '',
        shippingContactPhone: data.shippingContactPhone || '',
        shippingSpecialInstructions: data.shippingSpecialInstructions || '',
        notes: data.notes || '',
      });
    }
  }

  private getEventValue(event: CustomEvent<string> | Event): string {
    return extractModusValue(event);
  }

  // Modus Bridge Pattern handlers
  onDescriptionChange(event: CustomEvent<string> | Event): void {
    const value = this.getEventValue(event);
    this.form.get('description')?.setValue(value);
  }

  onStatusChange(event: CustomEvent<string> | Event): void {
    const value = this.getEventValue(event);
    this.form.get('status')?.setValue(value);
  }

  onPriorityChange(event: CustomEvent<string> | Event): void {
    const value = this.getEventValue(event);
    this.form.get('priority')?.setValue(value);
  }

  onBuildingTypeChange(event: CustomEvent<string> | Event): void {
    const value = this.getEventValue(event);
    this.form.get('buildingType')?.setValue(value);
  }

  onPrimaryMaterialChange(event: CustomEvent<string> | Event): void {
    const value = this.getEventValue(event);
    this.form.get('primaryMaterial')?.setValue(value);
  }

  onMaterialTypeChange(event: CustomEvent<string> | Event): void {
    const value = this.getEventValue(event);
    this.form.get('materialType')?.setValue(value);
  }

  onBudgetChange(event: CustomEvent<number | string> | Event): void {
    const numValue = extractModusNumberValue(event);
    this.form.get('budget')?.setValue(numValue);
  }

  onTeamSizeChange(event: CustomEvent<number | string> | Event): void {
    const numValue = extractModusNumberValue(event);
    this.form.get('teamSize')?.setValue(numValue);
  }

  onEstimatedCompletionChange(event: CustomEvent<string> | Event): void {
    const pickerValue = this.getEventValue(event);
    // Convert from picker format to ISO using the pipe
    const isoValue = this.modusWcDateFormatPipe.transform(pickerValue, this.datePickerFormat(), 'iso8601');
    this.form.get('estimatedCompletion')?.setValue(isoValue || '');
  }

  onActualCompletionChange(event: CustomEvent<string> | Event): void {
    const pickerValue = this.getEventValue(event);
    // Convert from picker format to ISO using the pipe
    const isoValue = this.modusWcDateFormatPipe.transform(pickerValue, this.datePickerFormat(), 'iso8601');
    this.form.get('actualCompletion')?.setValue(isoValue || '');
  }

  onCustomerContactPersonChange(event: CustomEvent<string> | Event): void {
    const value = this.getEventValue(event);
    this.form.get('customerContactPerson')?.setValue(value);
  }

  onCustomerEmailChange(event: CustomEvent<string> | Event): void {
    const value = this.getEventValue(event);
    this.form.get('customerEmail')?.setValue(value);
  }

  onCustomerPhoneChange(event: CustomEvent<string> | Event): void {
    const value = this.getEventValue(event);
    this.form.get('customerPhone')?.setValue(value);
  }

  onShippingStreetAddressChange(event: CustomEvent<string> | Event): void {
    const value = this.getEventValue(event);
    this.form.get('shippingStreetAddress')?.setValue(value);
  }

  onShippingCityChange(event: CustomEvent<string> | Event): void {
    const value = this.getEventValue(event);
    this.form.get('shippingCity')?.setValue(value);
  }

  onShippingProvinceStateChange(event: CustomEvent<string> | Event): void {
    const value = this.getEventValue(event);
    this.form.get('shippingProvinceState')?.setValue(value);
  }

  onShippingPostalCodeChange(event: CustomEvent<string> | Event): void {
    const value = this.getEventValue(event);
    this.form.get('shippingPostalCode')?.setValue(value);
  }

  onShippingCountryChange(event: CustomEvent<string> | Event): void {
    const value = this.getEventValue(event);
    this.form.get('shippingCountry')?.setValue(value);
  }

  onShippingContactPersonChange(event: CustomEvent<string> | Event): void {
    const value = this.getEventValue(event);
    this.form.get('shippingContactPerson')?.setValue(value);
  }

  onShippingContactPhoneChange(event: CustomEvent<string> | Event): void {
    const value = this.getEventValue(event);
    this.form.get('shippingContactPhone')?.setValue(value);
  }

  onShippingSpecialInstructionsChange(event: CustomEvent<string> | Event): void {
    const value = this.getEventValue(event);
    this.form.get('shippingSpecialInstructions')?.setValue(value);
  }

  onNotesChange(event: CustomEvent<string> | Event): void {
    const value = this.getEventValue(event);
    this.form.get('notes')?.setValue(value);
  }
}
