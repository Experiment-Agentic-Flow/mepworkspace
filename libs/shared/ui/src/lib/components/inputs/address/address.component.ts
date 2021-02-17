import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
// import { CountrySelectComponent } from '../../../../../../../../../libs/shared/sites/ui/src/lib/shared/country-select/country-select.component';

import { Address } from './address.model';

@Component({
  selector: 'mep-address',
  templateUrl: './address.component.html',
  styleUrls: ['./address.component.scss'],
})
export class AddressComponent implements OnInit {
  @Input() address: Address;
  // @ViewChild(CountrySelectComponent) countrySelectComponent: CountrySelectComponent;

  addressForm: FormGroup;
  //isBusy$: Observable<boolean>;
  safeForDeactivate = true;
  alive = true;
  isSubmitted: boolean;
  country: { code: string; name: any };

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private translocoService: TranslocoService,
    private route: ActivatedRoute
  ) {}

  ngOnDestroy(): void {
    this.alive = false;
  }

  ngOnInit(): void {
    let address: Address = {
      addressLine1: '',
      addressLine2: '',
      city: '',
      country: '',
      postalCode: '',
      stateProvince: '',
    };

    if (Object.keys(this.translocoService.translateObject('countries')).includes(address.country)) {
      const translatedCountryName = this.translocoService.translate(`countries.${address.country}`);
      this.country = { code: address.country, name: translatedCountryName };
    }

    // return this.formBuilder.group({
    //   id: address.id,
    //   siteDetails: this.formBuilder.group({
    //     name: [address.name, [this.whitespaceValidator]],
    //   }),
    //   address: this.formBuilder.group({
    //     addressLine1: address.addressLine1,
    //     addressLine2: address.addressLine2,
    //     city: address.city,
    //     stateProvince: address.stateProvince,
    //     postalCode: address.postalCode,
    //     country: address.country,
    //   }),
    // });
  }

  onSelectedCountryChanged(event) {
    this.addressForm.get('address.country').setValue(event);
  }
}
