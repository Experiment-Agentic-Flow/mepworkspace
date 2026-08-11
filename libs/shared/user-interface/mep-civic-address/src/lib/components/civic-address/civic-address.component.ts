import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ChangeDetectionStrategy,
} from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Countries, ProvincesOfCA, StatesOfUS } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CivicAddress } from './model/civic-address.model';

@Component({
  selector: 'mep-civic-address',
  templateUrl: './civic-address.component.html',
  styleUrls: ['./civic-address.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CivicAddressComponent implements OnInit, OnChanges, OnDestroy {
  @Output() civicAddressChanged = new EventEmitter();

  @Input() id: string;
  @Input() isReadonly: boolean;
  @Input() isDraft: boolean;
  @Input() isDigital: boolean;
  @Input() isRequired: boolean;

  @Input() sameAddressEvent: EventEmitter<boolean> = new EventEmitter<boolean>();

  @Input() emailToSupplierCheck: EventEmitter<any> = new EventEmitter<any>();
  @Input() sendEvent: EventEmitter<any> = new EventEmitter<any>();
  @Input() saveEvent: EventEmitter<any> = new EventEmitter<any>();
  @Input() syncEvent: EventEmitter<any> = new EventEmitter<any>();
  @Input() loadedAddress: CivicAddress;

  civicAddress: CivicAddress;
  civicAddressForm: FormGroup;
  tooltipText: string;
  states: string[];
  countries: string[];
  capitalizedId: string;
  isEmailToSupplierCheck = false;
  isSyncSubmitted = false;
  isSubmitted = false;
  translationBaseSelector = 'mepCivicAddress';

  private unsubscribe$ = new Subject<void>();

  get countryControl() {
    return this.civicAddressForm?.get('country');
  }

  get address1Control() {
    return this.civicAddressForm?.get('address1');
  }

  get address2Control() {
    return this.civicAddressForm?.get('address2');
  }

  get cityControl() {
    return this.civicAddressForm?.get('city');
  }

  get stateProvinceControl() {
    return this.civicAddressForm?.get('stateProvince');
  }

  get postalCodeControl() {
    return this.civicAddressForm?.get('postalCode');
  }

  constructor(
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService
  ) {
    this.setupForm();
  }

  ngOnInit(): void {
    this.setupFormStatus();

    this.capitalizeFirstLetter();

    this.submitSendEvent();
    this.emailToSupplierEvent();
    this.submitSyncEvent();
    this.submitSaveEvent();

    this.formValueChanges();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.loadedAddress?.currentValue) {
      this.civicAddress = changes.loadedAddress.currentValue;
      this.loadInformations();
    }

    if (changes?.isReadonly?.currentValue) {
      this.isReadonly = changes.isReadonly.currentValue;
      this.disableCivicAddressFields();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  emailToSupplierEvent() {
    this.emailToSupplierCheck.subscribe((event) => {
      this.isEmailToSupplierCheck = event;
    });
  }

  submitSendEvent() {
    this.sendEvent.subscribe((event) => {
      this.isSubmitted = event;
      this.isRequired = true;
    });
  }

  submitSyncEvent() {
    this.syncEvent.subscribe((event) => {
      this.isSyncSubmitted = event;
      this.addValidationRules();
    });
  }

  submitSaveEvent() {
    this.saveEvent.subscribe((event) => {
      this.isSubmitted = event;
    });
  }

  updateTextOfTooltip(event: any) {
    const selectedItem = event.selectedItem;

    this.tooltipText = selectedItem ? selectedItem : '';
  }

  setupFormStatus() {
    this.sameAddressEvent.subscribe((event) => {
      event === true ? this.civicAddressForm.disable() : this.verifyIfFormAlreadyEnabled();
    });
  }

  setupRequiredField() {
    return this.isEmailToSupplierCheck || this.isSyncSubmitted || this.isDigital;
  }

  displayErrorMessage() {
    return this.isSubmitted && (this.isEmailToSupplierCheck || this.isDigital);
  }

  displaySyncError() {
    if (this.isRequired) {
      return this.isSyncSubmitted;
    } else {
      return !this.addressIsEmpty(this.civicAddress) && this.isSyncSubmitted;
    }
  }

  addValidationRules() {
    this.countryControl.updateValueAndValidity();
    this.address1Control.updateValueAndValidity();
    this.address2Control.updateValueAndValidity();
    this.cityControl.updateValueAndValidity();
    this.stateProvinceControl.updateValueAndValidity();
    this.postalCodeControl.updateValueAndValidity();
  }

  private verifyIfFormAlreadyEnabled() {
    if (this.civicAddressForm.disabled) this.civicAddressForm.enable();
  }

  private setupForm() {
    this.civicAddressForm = this.formBuilder.group({
      country: ['', this.getValidators([this.requiredValidator.bind(this), Validators.maxLength(128)])],
      address1: ['', this.getValidators([this.requiredValidator.bind(this), Validators.maxLength(55)])],
      address2: ['', this.getValidators([Validators.maxLength(55)])],
      city: [
        '',
        this.getValidators([this.requiredValidator.bind(this), Validators.minLength(2), Validators.maxLength(30)]),
      ],
      stateProvince: ['', this.getValidators([this.requiredValidator.bind(this)])],
      postalCode: [
        '',
        this.getValidators([this.requiredValidator.bind(this), Validators.minLength(5), Validators.maxLength(15)]),
      ],
    });

    this.countries = Countries.map((x) => x.name);

    this.countryControl.valueChanges.subscribe((val) => {
      this.states = this.checkCountryControl(val);
    });

    this.disableCivicAddressFields();
  }

  private formValueChanges() {
    this.civicAddressForm?.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      let selectedState =
        ProvincesOfCA.find((x) => x.name === this.stateProvinceControl.value) ??
        StatesOfUS.find((x) => x.name === this.stateProvinceControl.value);

      this.civicAddress = {
        country: this.countryControl.value,
        address1: this.address1Control.value,
        address2: this.address2Control.value,
        city: this.cityControl.value,
        stateProvince: selectedState?.abbreviation ?? null,
        postalCode: this.postalCodeControl.value,
      } as CivicAddress;

      this.civicAddressChanged.emit({ updatedCivicAddress: this.civicAddress });
    });
  }

  private loadInformations() {
    this.civicAddressForm?.patchValue(
      {
        country: Countries.find((x) => x.abbreviation === this.civicAddress.country).name,
        address1: this.civicAddress.address1,
        address2: this.civicAddress.address2,
        city: this.civicAddress.city,
        stateProvince: this.getNameOfState(this.civicAddress.stateProvince),
        postalCode: this.civicAddress.postalCode,
      },
      { emitEvent: false }
    );

    this.states = this.checkCountryControl(this.countryControl.value);
  }

  private getNameOfState(abbreviation: string) {
    let result =
      ProvincesOfCA.find((x) => x.abbreviation === abbreviation)?.name ??
      StatesOfUS.find((x) => x.abbreviation === abbreviation)?.name;

    return result ?? abbreviation;
  }

  private addressIsEmpty(civicAddress: CivicAddress): boolean {
    let isEmpty = true;
    if (civicAddress) {
      isEmpty = this.allPropertiesAreNullOrEmpty(civicAddress);
    }

    return isEmpty;
  }

  private allPropertiesAreNullOrEmpty(obj: CivicAddress): boolean {
    return Object.values(obj).every((val) => val === '' || val === null || val === undefined);
  }

  private capitalizeFirstLetter() {
    if (this.id) {
      this.capitalizedId = this.id.charAt(0).toUpperCase() + this.id.slice(1);
    }
  }

  private checkCountryControl(val: any) {
    switch (val) {
      case this.countries[0]:
        return ProvincesOfCA.map((x) => x.name);
      case this.countries[1]:
        return StatesOfUS.map((x) => x.name);
      default:
        return [this.translocoService.translate(`${this.translationBaseSelector}.warning.noData`)];
    }
  }

  private disableCivicAddressFields() {
    if (this.isReadonly) {
      this.address1Control.disable();
      this.address2Control.disable();
      this.cityControl.disable();
      this.stateProvinceControl.disable();
      this.postalCodeControl.disable();
      this.countryControl.disable();
    }
  }

  private getValidators(validators: ValidatorFn[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if ((!!control?.value && control?.value?.length && control?.value?.trim() !== '') || this.id !== 'project') {
        return Validators.compose(validators)(control);
      } else {
        return null;
      }
    };
  }

  private requiredValidator(control: AbstractControl) {
    const value = control?.value;
    const isEmpty = !value || (typeof value === 'string' && value.trim() === '');

    if (isEmpty) {
      return { required: true };
    }
    return null;
  }
}
