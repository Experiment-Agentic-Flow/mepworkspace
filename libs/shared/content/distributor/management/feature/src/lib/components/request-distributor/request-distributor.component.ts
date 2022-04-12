import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { RequestDistributor } from '../../models/request-distributor';
import { Country } from '../../models/country.enum';

@Component({
  selector: 'mep-request-distributor',
  templateUrl: './request-distributor.component.html',
  styleUrls: ['./request-distributor.component.scss'],
})
export class RequestDistributorComponent implements OnInit {
  countries = [];
  requestDistributor: RequestDistributor = new RequestDistributor();
  formGroup: FormGroup;

  // Company details
  get companyNameControl() {
    return this.formGroup?.get('companyName');
  }
  get branchControl() {
    return this.formGroup?.get('branch');
  }
  get addressControl() {
    return this.formGroup?.get('address');
  }
  get cityControl() {
    return this.formGroup?.get('city');
  }
  get stateControl() {
    return this.formGroup?.get('state');
  }
  get postalCodeControl() {
    return this.formGroup?.get('postalCode');
  }
  get countryControl() {
    return this.formGroup?.get('countrySelect');
  }

  // Supplier contact details
  get suppFirstNameControl() {
    return this.formGroup?.get('suppFirstName');
  }
  get suppLastNameControl() {
    return this.formGroup?.get('suppLastName');
  }
  get suppPhoneControl() {
    return this.formGroup?.get('suppPhone');
  }
  get suppPhoneExtControl() {
    return this.formGroup?.get('suppPhoneExt');
  }
  get suppEmailControl() {
    return this.formGroup?.get('suppEmail');
  }

  // My contact details
  get myFirstNameControl() {
    return this.formGroup?.get('myFirstName');
  }
  get myLastNameControl() {
    return this.formGroup?.get('myLastName');
  }
  get myPhoneControl() {
    return this.formGroup?.get('myPhone');
  }
  get myPhoneExtControl() {
    return this.formGroup?.get('myPhoneExt');
  }
  get myEmailControl() {
    return this.formGroup?.get('myEmail');
  }

  // Supplier account no. & message
  get suppAccNoControl() {
    return this.formGroup?.get('suppAccNo');
  }
  get supplierMsgControl() {
    return this.formGroup?.get('supplierMsg');
  }

  constructor(private formBuilder: FormBuilder, private translation: TranslocoService) {}

  ngOnInit(): void {
    this.formGroup = this.formBuilder.group({});

    this.formGroup.addControl('companyName', new FormControl('', [Validators.required]));
    this.formGroup.addControl('branch', new FormControl());
    this.formGroup.addControl('address', new FormControl('', [Validators.required]));
    this.formGroup.addControl('city', new FormControl('', [Validators.required]));
    this.formGroup.addControl('state', new FormControl('', [Validators.required]));
    this.formGroup.addControl('postalCode', new FormControl('', [Validators.required]));
    this.formGroup.addControl('countrySelect', new FormControl('', [Validators.required]));

    this.formGroup.addControl('suppFirstName', new FormControl());
    this.formGroup.addControl('suppLastName', new FormControl());
    this.formGroup.addControl('suppPhone', new FormControl());
    this.formGroup.addControl('suppPhoneExt', new FormControl());
    this.formGroup.addControl('suppEmail', new FormControl());

    this.formGroup.addControl('myFirstName', new FormControl());
    this.formGroup.addControl('myLastName', new FormControl());
    this.formGroup.addControl('myPhone', new FormControl());
    this.formGroup.addControl('myPhoneExt', new FormControl());
    this.formGroup.addControl('myEmail', new FormControl());

    this.formGroup.addControl('suppAccNo', new FormControl());
    this.formGroup.addControl('supplierMsg', new FormControl());

    const prefix = 'distributorManagement.addDistributors.';
    this.countries = [
      { value: Country.USA, label: this.translation.translate<string>(prefix + 'countries.usa') },
      { value: Country.Canada, label: this.translation.translate<string>(prefix + 'countries.canada') },
      { value: Country.UK, label: this.translation.translate<string>(prefix + 'countries.uk') },
    ];
  }
}
