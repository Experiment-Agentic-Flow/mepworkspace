import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { IAutocompleteItem } from '@trimble-oss/moduswebcomponents';
import { Manufacturer, COUNTRIES, Country, Currency } from '@hcworkspace/building-materials/file-processing/model';

@Component({
  selector: 'mep-uploaded-file-metadata',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './uploaded-file-metadata.component.html',
  styleUrls: ['./uploaded-file-metadata.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class UploadedFileMetadataComponent {
  readonly manufacturers = input<Manufacturer[]>([]);

  readonly manufacturerItems = computed<IAutocompleteItem[]>(() =>
    this.manufacturers().map((manufacturer) => ({
      label: manufacturer.name,
      value: manufacturer.id,
      visibleInMenu: true,
    }))
  );

  readonly uploadFileMetadataForm = new FormGroup({
    manufacturer: new FormControl<string>(null, { nonNullable: true, validators: Validators.required }),
    countries: new FormControl<string[]>([], { nonNullable: true, validators: Validators.required }),
    hasPricing: new FormControl<boolean>(false, { nonNullable: true, validators: Validators.required }),
    effectiveDate: new FormControl<string>(null, { nonNullable: true }),
    currency: new FormControl<string>(null, { nonNullable: true }),
  });

  readonly currencyValue = toSignal(this.uploadFileMetadataForm.controls.currency.valueChanges, {
    initialValue: this.uploadFileMetadataForm.controls.currency.value,
  });

  countryItems: IAutocompleteItem[] = COUNTRIES.map((country) => ({
    label: country.country,
    value: country.country,
    visibleInMenu: true,
    checkbox: true,
  }));

  currencyItems: IAutocompleteItem[] = COUNTRIES.map((country) => ({
    label: country.currency,
    value: country.currency,
    visibleInMenu: true,
  }));

  onManufacturerSelect(event: CustomEvent<IAutocompleteItem>): void {
    this.uploadFileMetadataForm.controls.manufacturer.setValue(event.detail.value);
    this.uploadFileMetadataForm.controls.manufacturer.markAsDirty();
  }

  onManufacturerClear(): void {
    this.uploadFileMetadataForm.controls.manufacturer.setValue(null);
    this.uploadFileMetadataForm.controls.manufacturer.markAsDirty();
  }

  onCountrySelect(event: CustomEvent<IAutocompleteItem>): void {
    const selectedCountries = this.uploadFileMetadataForm.controls.countries.value;
    const updatedCountries = selectedCountries.includes(event.detail.value)
      ? selectedCountries.filter((country) => country !== event.detail.value)
      : [...selectedCountries, event.detail.value];

    this.updateCountrySelection(updatedCountries);
  }

  onCountryChipRemove(event: CustomEvent<IAutocompleteItem>): void {
    setTimeout(() => {
      const updatedCountries = this.uploadFileMetadataForm.controls.countries.value.filter(
        (country) => country !== event.detail.value
      );
      this.updateCountrySelection(updatedCountries);
    }, 0);
  }

  updateCountrySelection(updatedCountries: string[]): void {
    this.uploadFileMetadataForm.controls.countries.setValue(updatedCountries);
    this.uploadFileMetadataForm.controls.countries.markAsDirty();
    this.setPreselectedCurrency();
  }

  setPreselectedCurrency(): void {
    if (this.uploadFileMetadataForm.controls.hasPricing.value) {
      const selectedCountries = this.uploadFileMetadataForm.controls.countries.value;
      if (selectedCountries.includes(Country.US)) {
        this.uploadFileMetadataForm.controls.currency.setValue(Currency.USD);
      } else if (selectedCountries.includes(Country.Canada)) {
        this.uploadFileMetadataForm.controls.currency.setValue(Currency.CAD);
      }
    }
  }

  validatorsUpdate(): void {
    if (this.uploadFileMetadataForm.controls.hasPricing.value) {
      this.uploadFileMetadataForm.controls.effectiveDate.setValidators(Validators.required);
      this.uploadFileMetadataForm.controls.currency.setValidators(Validators.required);
    } else {
      this.uploadFileMetadataForm.controls.effectiveDate.clearValidators();
      this.uploadFileMetadataForm.controls.currency.clearValidators();
    }

    this.uploadFileMetadataForm.controls.effectiveDate.updateValueAndValidity();
    this.uploadFileMetadataForm.controls.currency.updateValueAndValidity();
  }

  onHasPricingChange(value: boolean): void {
    this.uploadFileMetadataForm.controls.hasPricing.setValue(value);
    this.uploadFileMetadataForm.controls.hasPricing.markAsDirty();
    this.setPreselectedCurrency();
    this.validatorsUpdate();
  }

  onEffectiveDateChange(event: CustomEvent): void {
    const dateInputValue: string = event.detail.target.value;

    this.uploadFileMetadataForm.controls.effectiveDate.setValue(dateInputValue);
    this.uploadFileMetadataForm.controls.effectiveDate.markAsDirty();
  }

  onCurrencySelect(event: CustomEvent<IAutocompleteItem>): void {
    this.uploadFileMetadataForm.controls.currency.setValue(event.detail.value);
    this.uploadFileMetadataForm.controls.currency.markAsDirty();
  }

  onCurrencyClear(): void {
    this.uploadFileMetadataForm.controls.currency.setValue(null);
    this.uploadFileMetadataForm.controls.currency.markAsDirty();
  }
}
