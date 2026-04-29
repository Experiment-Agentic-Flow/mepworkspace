import { ChangeDetectionStrategy, Component, input, output, OnInit, inject, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ModusWcTextInputComponent } from '@hcworkspace/fabui-design/ui-components';
import { extractModusValue } from '@hcworkspace/fabui-design/shared/util';

export interface LocationFormData {
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
}

@Component({
  selector: 'fabui-wizard-step4-location',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ModusWcTextInputComponent],
  templateUrl: './step4-location.component.html',
  styleUrl: '../create-project-wizard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step4LocationComponent implements OnInit {
  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);

  // Inputs
  readonly initialData = input<Partial<LocationFormData> | null>(null);

  // Outputs
  readonly valueChange = output<LocationFormData>();
  readonly validityChange = output<boolean>();

  // Reactive Form
  readonly form = this.fb.group({
    addressLine1: [''],
    addressLine2: [''],
    city: [''],
    state: [''],
    postalCode: [''],
  });

  ngOnInit(): void {
    // Initialize with data if provided
    if (this.initialData()) {
      this.form.patchValue({
        addressLine1: this.initialData()?.addressLine1 || '',
        addressLine2: this.initialData()?.addressLine2 || '',
        city: this.initialData()?.city || '',
        state: this.initialData()?.state || '',
        postalCode: this.initialData()?.postalCode || '',
      });
    }

    // Emit value changes to parent
    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((values) => {
      const formData: LocationFormData = {
        addressLine1: values.addressLine1,
        addressLine2: values.addressLine2,
        city: values.city,
        state: values.state,
        postalCode: values.postalCode,
      };
      this.valueChange.emit(formData);
    });

    // Emit validity changes to parent
    this.form.statusChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.validityChange.emit(this.form.valid);
    });
  }

  // Methods
  onFieldChange(field: string, event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.form.patchValue({ [field]: value });
  }
}
