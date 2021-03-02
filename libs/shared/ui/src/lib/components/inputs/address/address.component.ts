import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';

@Component({
  selector: 'mep-address-inputs',
  templateUrl: './address.component.html',
  styleUrls: ['./address.component.scss'],
})
export class AddressComponent {
  @Input() form: FormGroup;
  @Input() isFormSubmitted: boolean;

  constructor(private formBuilder: FormBuilder) {
    this.form = this.formBuilder.group({
      addressLine1: [],
      addressLine2: [],
      city: [],
      country: [],
      postalCode: [],
      stateProvince: [],
    });
  }

  public get addressLine1() {
    return this.form.get('addressLine1') || null;
  }

  public get addressLine2() {
    return this.form.get('addressLine2') || null;
  }

  public get city() {
    return this.form.get('city') || null;
  }

  public get stateProvince() {
    return this.form.get('stateProvince') || null;
  }

  public get postalCode() {
    return this.form.get('postalCode') || null;
  }

  public get country() {
    return this.form.get('country') || null;
  }

  onSelectedCountryChanged(event) {
    this.form.get('country').setValue(event);
  }
}
