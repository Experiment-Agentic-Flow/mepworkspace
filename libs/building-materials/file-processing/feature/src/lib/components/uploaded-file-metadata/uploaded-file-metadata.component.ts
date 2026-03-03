import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { IAutocompleteItem } from '@trimble-oss/moduswebcomponents';
import { Manufacturer } from '@hcworkspace/building-materials/file-processing/model';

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

  uploadFileMetadataForm = new FormGroup({
    manufacturer: new FormControl<string>(null, { nonNullable: true, validators: Validators.required }),
    countries: new FormControl<string[]>([], { nonNullable: true, validators: Validators.required }),
    hasPricing: new FormControl<boolean>(false, { nonNullable: true, validators: Validators.required }),
    effectiveDate: new FormControl<string>(null, { nonNullable: true, validators: Validators.required }),
    currency: new FormControl<string>(null, { nonNullable: true, validators: Validators.required }),
  });

  countryItems: IAutocompleteItem[] = [
    { label: 'USA', value: 'usa', visibleInMenu: true, checkbox: true },
    { label: 'Canada', value: 'canada', visibleInMenu: true, checkbox: true },
  ];

  currencyItems: IAutocompleteItem[] = [
    { label: 'USD', value: 'usd', visibleInMenu: true },
    { label: 'CAD', value: 'cad', visibleInMenu: true },
  ];

  onManufacturerSelect(event: CustomEvent<IAutocompleteItem>): void {
    this.uploadFileMetadataForm.controls.manufacturer.setValue(event.detail.value);
    this.uploadFileMetadataForm.controls.manufacturer.markAsDirty();
  }

  onManufacturerClear(): void {
    this.uploadFileMetadataForm.controls.manufacturer.setValue(null);
    this.uploadFileMetadataForm.controls.manufacturer.markAsDirty();
  }

  onCountrySelect(event: CustomEvent<IAutocompleteItem>): void {
    const updatedCountries = [...this.uploadFileMetadataForm.controls.countries.value, event.detail.value];

    this.uploadFileMetadataForm.controls.countries.setValue(updatedCountries);
    this.uploadFileMetadataForm.controls.countries.markAsDirty();
  }

  onCountryChipRemove(event: CustomEvent<IAutocompleteItem>): void {
    const updatedCountries = this.uploadFileMetadataForm.controls.countries.value.filter(
      (country) => country !== event.detail.value
    );

    this.uploadFileMetadataForm.controls.countries.setValue(updatedCountries);
    this.uploadFileMetadataForm.controls.countries.markAsDirty();
  }

  onHasPricingChange(value: boolean): void {
    this.uploadFileMetadataForm.controls.hasPricing.setValue(value);
    this.uploadFileMetadataForm.controls.hasPricing.markAsDirty();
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
