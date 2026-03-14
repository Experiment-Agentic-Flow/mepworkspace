import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, OnInit, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ModusWcTextInputComponent } from '@hcworkspace/fabui-design/ui-components';
import { extractModusValue } from '@hcworkspace/fabui-design/shared/util';

interface LocationFormData {
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
}

@Component({
  selector: 'fabui-location-section',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ModusWcTextInputComponent],
  templateUrl: './location-section.component.html',
  styleUrl: '../../project-settings.component.scss', // Shared stylesheet
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocationSectionComponent implements OnInit {
  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);

  // Inputs from parent
  readonly initialData = input<Partial<LocationFormData> | null>(null);

  // Outputs to parent
  readonly valueChange = output<Partial<LocationFormData>>();
  readonly validityChange = output<boolean>();

  // Reactive Form
  readonly form = this.fb.group({
    addressLine1: [''],
    addressLine2: [''],
    city: [''],
    state: [''],
    postalCode: [''],
  });

  constructor() {
    // Initialize with data if provided
    effect(() => {
      const data = this.initialData();
      if (data) {
        this.form.patchValue({
          addressLine1: data.addressLine1 || '',
          addressLine2: data.addressLine2 || '',
          city: data.city || '',
          state: data.state || '',
          postalCode: data.postalCode || '',
        });
      }
    });

    // Emit value changes to parent
    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((values) => {
      this.valueChange.emit(values as Partial<LocationFormData>);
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
        addressLine1: data.addressLine1 || '',
        addressLine2: data.addressLine2 || '',
        city: data.city || '',
        state: data.state || '',
        postalCode: data.postalCode || '',
      });
    }
  }

  // Modus Bridge Pattern handlers
  onAddressLine1Change(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.form.get('addressLine1')?.setValue(value);
  }

  onAddressLine2Change(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.form.get('addressLine2')?.setValue(value);
  }

  onCityChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.form.get('city')?.setValue(value);
  }

  onStateChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.form.get('state')?.setValue(value);
  }

  onPostalCodeChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.form.get('postalCode')?.setValue(value);
  }
}
