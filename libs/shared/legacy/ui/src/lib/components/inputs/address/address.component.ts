import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-address-inputs',
  templateUrl: './address.component.html',
  styleUrls: ['./address.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AddressComponent {
  @Input() form: FormGroup;

  @Input() selectedCountry: { code: string; name: any };
  @Output() selectedCountryChange = new EventEmitter<string>();

  constructor() {}

  public get addressLine1() {
    return this.form.get('addressLine1') || '';
  }

  public get addressLine2() {
    return this.form.get('addressLine2') || '';
  }

  public get city() {
    return this.form.get('city') || '';
  }

  public get stateProvince() {
    return this.form.get('stateProvince') || '';
  }

  public get postalCode() {
    return this.form.get('postalCode') || '';
  }

  public get country() {
    return this.form.get('country') || '';
  }

  onSelectedCountryChanged(event) {
    this.form.get('country').setValue(event);
    //should mark the control dirty and touched otherwise the form is not marked as dirty and touched
    this.form.get('country').markAsDirty();
    this.form.get('country').markAsTouched();
    this.selectedCountryChange.emit(event);
  }

  showWarningForInvalidField(fieldName: string) {
    return this.form.get(fieldName).invalid && this.form.get(fieldName).dirty;
  }
}
