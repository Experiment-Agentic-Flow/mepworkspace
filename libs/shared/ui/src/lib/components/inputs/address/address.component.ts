import { Component, forwardRef, OnDestroy, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  FormBuilder,
  FormGroup,
  Validators,
  FormControl,
  NG_VALIDATORS,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
// import { CountrySelectComponent } from '../../../../../../../../../libs/shared/sites/ui/src/lib/shared/country-select/country-select.component';

import { Address } from './address.model';
import { Subscription } from 'rxjs';

// describes what the return value of the form control will look like
export interface AddressFormValues {
  addressLine1: string;
  addressLine2: string;
  city: string;
  stateProvince: string;
  postalCode: string;
  country: string;
}

@Component({
  selector: 'mep-address-inputs',
  templateUrl: './address.component.html',
  styleUrls: ['./address.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AddressComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => AddressComponent),
      multi: true,
    },
  ],
})
export class AddressComponent implements ControlValueAccessor, OnInit {
  // @Input() addressFormGroup: FormGroup;
  // @ViewChild(CountrySelectComponent) countrySelectComponent: CountrySelectComponent;

  form: FormGroup;
  subscriptions: Subscription[] = [];

  addressForm: FormGroup;
  //isBusy$: Observable<boolean>;
  safeForDeactivate = true;
  alive = true;
  isSubmitted: boolean;
  country: { code: string; name: any };
  address: Address = {
    addressLine1: '',
    addressLine2: '',
    city: '',
    country: '',
    postalCode: '',
    stateProvince: '',
  };

  get value(): AddressFormValues {
    return this.form.value;
  }

  set value(value: AddressFormValues) {
    this.form.setValue(value);
    this.onChange(value);
    this.onTouched();
  }

  get emailControl() {
    return this.form.controls.email;
  }

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private translocoService: TranslocoService,
    private route: ActivatedRoute
  ) {
    this.form = this.formBuilder.group({
      addressLine1: [],
      addressLine2: [],
      city: [],
      country: [],
      postalCode: [],
      stateProvince: [],
    });

    this.subscriptions.push(
      // any time the inner form changes update the parent of any change
      this.form.valueChanges.subscribe((value) => {
        this.onChange(value);
        this.onTouched();
      })
    );
  }

  ngOnDestroy() {
    this.subscriptions.forEach((s) => s.unsubscribe());
  }

  onChange: any = () => {};
  onTouched: any = () => {};

  registerOnChange(fn) {
    this.onChange = fn;
  }

  writeValue(value) {
    if (value) {
      this.value = value;
    }

    if (value === null) {
      this.form.reset();
    }
  }

  registerOnTouched(fn) {
    this.onTouched = fn;
  }

  // communicate the inner form validation to the parent form
  validate(_: FormControl) {
    return this.form.valid ? null : { address: { valid: false } };
  }

  // controls() {
  //   let address: Address = {
  //     addressLine1: '',
  //     addressLine2: '',
  //     city: '',
  //     country: '',
  //     postalCode: '',
  //     stateProvince: '',
  //   };
  //   return address;
  // }

  // ngOnDestroy(): void {
  //   this.alive = false;
  // }

  ngOnInit(): void {}

  onSelectedCountryChanged(event) {
    this.form.get('address.country').setValue(event);
  }
}
