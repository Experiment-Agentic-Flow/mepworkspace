import { Component, DestroyRef, effect, inject, input, OnInit, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ModusWcTextInputComponent } from '@hcworkspace/fabui-design/ui-components';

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
  onAddressLine1Change(event: any): void {
    const value = event.detail ?? '';
    this.form.get('addressLine1')?.setValue(value);
  }

  onAddressLine2Change(event: any): void {
    const value = event.detail ?? '';
    this.form.get('addressLine2')?.setValue(value);
  }

  onCityChange(event: any): void {
    const value = event.detail ?? '';
    this.form.get('city')?.setValue(value);
  }

  onStateChange(event: any): void {
    const value = event.detail ?? '';
    this.form.get('state')?.setValue(value);
  }

  onPostalCodeChange(event: any): void {
    const value = event.detail ?? '';
    this.form.get('postalCode')?.setValue(value);
  }
}
