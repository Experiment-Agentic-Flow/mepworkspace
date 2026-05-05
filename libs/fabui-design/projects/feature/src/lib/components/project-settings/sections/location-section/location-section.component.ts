import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ModusWcTextInputComponent } from '@hcworkspace/fabui-design/ui-components';
import { CountryOption, extractModusValue, ISO_3166_COUNTRY_OPTIONS } from '@hcworkspace/fabui-design/shared/util';

export interface LocationFormData {
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  /** ISO 3166-1 alpha-2 */
  country?: string;
}

@Component({
  selector: 'fabui-location-section',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ModusWcTextInputComponent],
  templateUrl: './location-section.component.html',
  styleUrl: '../../project-settings.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocationSectionComponent {
  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);

  readonly initialData = input<Partial<LocationFormData> | null>(null);

  readonly valueChange = output<Partial<LocationFormData>>();
  readonly validityChange = output<boolean>();

  readonly form = this.fb.group({
    addressLine1: [''],
    addressLine2: [''],
    city: [''],
    state: [''],
    postalCode: [''],
    country: [''],
  });

  readonly countryQuery = signal('');
  readonly countryDropdownOpen = signal(false);

  readonly filteredCountries = computed(() => {
    const q = this.countryQuery().trim().toLowerCase();
    const list = ISO_3166_COUNTRY_OPTIONS;
    if (!q) {
      return list.slice(0, 40);
    }
    return list.filter((c) => c.label.toLowerCase().includes(q) || c.value.toLowerCase().includes(q)).slice(0, 60);
  });

  private countryBlurTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      const data = this.initialData();
      if (data) {
        const countryCode = data.country?.trim() ?? '';
        this.form.patchValue({
          addressLine1: data.addressLine1 || '',
          addressLine2: data.addressLine2 || '',
          city: data.city || '',
          state: data.state || '',
          postalCode: data.postalCode || '',
          country: countryCode,
        });
        if (countryCode) {
          const label = ISO_3166_COUNTRY_OPTIONS.find((c) => c.value === countryCode)?.label ?? countryCode;
          this.countryQuery.set(label);
        } else {
          this.countryQuery.set('');
        }
      }
    });

    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((values) => {
      this.valueChange.emit(values as Partial<LocationFormData>);
    });

    this.form.statusChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.validityChange.emit(this.form.valid);
    });
  }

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

  onCountryInput(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.countryQuery.set(value);
    this.countryDropdownOpen.set(true);
    this.form.patchValue({ country: '' });
  }

  onCountryFocus(): void {
    if (this.countryBlurTimer) {
      clearTimeout(this.countryBlurTimer);
      this.countryBlurTimer = null;
    }
    this.countryDropdownOpen.set(true);
  }

  onCountryBlur(): void {
    this.countryBlurTimer = setTimeout(() => {
      this.countryDropdownOpen.set(false);
      const code = this.form.get('country')?.value?.trim();
      if (code) {
        const label = ISO_3166_COUNTRY_OPTIONS.find((c) => c.value === code)?.label ?? '';
        if (label) {
          this.countryQuery.set(label);
        }
      }
    }, 200);
  }

  selectCountry(option: CountryOption): void {
    this.form.patchValue({ country: option.value });
    this.countryQuery.set(option.label);
    this.countryDropdownOpen.set(false);
  }
}
