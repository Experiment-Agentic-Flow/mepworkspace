import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { Countries, ProvincesOfCA, StatesOfUS } from "@hcworkspace/shared/legacy/utils-common";
import { CivicAddress } from "@hcworkspace/sxui/orders/model";
import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";

@Component({
  selector: 'mep-sxui-order-civic-address',
  templateUrl: './order-civic-address.component.html',
  styleUrls: ['./order-civic-address.component.scss']
})
export class OrderCivicAddressComponent implements OnInit, OnDestroy {

  @Output() civicAddressChanged = new EventEmitter();

  @Input() id: string;
  @Input() isOrderReadonly: boolean;
  @Input() isOrderDraft: boolean;
  @Input() isDigital: boolean;

  @Input() sameAddressEvent: EventEmitter<boolean> = new EventEmitter<boolean>();

  @Input() emailToSupplierCheck: EventEmitter<any> = new EventEmitter<any>();
  @Input() sendOrderEvent: EventEmitter<any> = new EventEmitter<any>();
  @Input() saveCivicAddressEvent: EventEmitter<any> = new EventEmitter<any>();
  @Input() syncOrderEvent: EventEmitter<any> = new EventEmitter<any>();
  @Input() loadCivicAddressEvent: EventEmitter<CivicAddress> = new EventEmitter<CivicAddress>();

  civicAddress: CivicAddress;
  civicAddressForm: FormGroup;
  tooltipText: string;
  states: string[];
  countries: string[];
  capitalizedId: string;
  isEmailToSupplierCheck = false;
  isSyncSubmitted = false;
  isSendSubmitted = false;
  isFormInvalid = false;

  private unsubscribe$ = new Subject();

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
    private formBuilder: FormBuilder) { }

  ngOnInit(): void {
    this.setupOrderDeliveryForm();
    this.setupFormStatus();

    this.capitalizeFirstLetter();

    this.loadCiviAddressEvent();
    this.submitSendOrderEvent();
    this.emailToSupplierEvent();
    this.submitSyncOrderEvent();
    this.submitSaveCivicAddressEvent();

    this.formValueChanges();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  emailToSupplierEvent() {
    this.emailToSupplierCheck.subscribe((event) => {
      this.isEmailToSupplierCheck = event;
    });
  }

  submitSendOrderEvent() {
    this.sendOrderEvent.subscribe((event) => {
      this.isSendSubmitted = event;
    });
  }

  submitSyncOrderEvent() {
    this.syncOrderEvent.subscribe((event) => {
      this.isSyncSubmitted = event;
      this.addValidationRules();
    });
  }

  submitSaveCivicAddressEvent() {
    this.saveCivicAddressEvent.subscribe((event) => {
      this.isFormInvalid = !(event);
    });
  }

  loadCiviAddressEvent() {
    this.loadCivicAddressEvent.subscribe((civicAddress) => {
      this.civicAddress = civicAddress;
      this.loadInformations();
    });
  }

  updateTextOfTooltip(event: any) {
    const selectedItem = event.selectedItem;

    this.tooltipText = selectedItem ? selectedItem : "";
  }

  setupFormStatus() {
    this.sameAddressEvent.subscribe((event) => {
      event === true ? this.civicAddressForm.disable() : this.civicAddressForm.enable();
    });
  }

  setupRequiredField() {
    return this.isEmailToSupplierCheck || this.isSyncSubmitted || this.isDigital;
  }

  displayErrorMessage() {
    return this.isSendSubmitted && (this.isEmailToSupplierCheck || this.isDigital) || !(this.addressIsEmpty(this.civicAddress)) && !this.isSyncSubmitted;
  }

  addValidationRules() {
    this.countryControl.updateValueAndValidity();
    this.address1Control.updateValueAndValidity();
    this.address2Control.updateValueAndValidity();
    this.cityControl.updateValueAndValidity();
    this.stateProvinceControl.updateValueAndValidity();
    this.postalCodeControl.updateValueAndValidity();
  }

  private setupOrderDeliveryForm() {
    this.civicAddressForm = this.formBuilder.group({
      country: [null, [Validators.required, Validators.maxLength(128)]],
      address1: [null, [Validators.required, Validators.maxLength(55)]],
      address2: [null, [Validators.maxLength(55)]],
      city: [null, [Validators.required, Validators.minLength(2), Validators.maxLength(30)]],
      stateProvince: [null, [Validators.required]],
      postalCode: [null, [Validators.required, Validators.minLength(5), Validators.maxLength(15)]],
    });

    this.countries = Countries.map(x => x.name);

    this.countryControl.valueChanges.subscribe(val => {
      this.states = val === this.countries[0] ? ProvincesOfCA.map(x => x.name) : StatesOfUS.map(x => x.name);
    });
  }

  private formValueChanges() {
    this.civicAddressForm?.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      let selectedState = ProvincesOfCA.find(x => x.name === this.stateProvinceControl.value) ??
        StatesOfUS.find(x => x.name === this.stateProvinceControl.value);

      this.civicAddress = {
        country: this.countryControl.value,
        address1: this.address1Control.value,
        address2: this.address2Control.value,
        city: this.cityControl.value,
        stateProvince: selectedState?.abbreviation ?? null,
        postalCode: this.postalCodeControl.value
      } as CivicAddress;

      this.civicAddressChanged.emit({updatedCivicAddress: this.civicAddress });
    });
  }

  private loadInformations() {
    this.civicAddressForm?.patchValue({
      country: this.civicAddress.country,
      address1: this.civicAddress.address1,
      address2: this.civicAddress.address2,
      city: this.civicAddress.city,
      stateProvince: this.getNameOfState(this.civicAddress.stateProvince),
      postalCode: this.civicAddress.postalCode
    },{ emitEvent: false });

    if(this.countries) {
      this.states = this.countryControl.value === this.countries[0] ? ProvincesOfCA.map(x => x.name) : StatesOfUS.map(x => x.name);
    }
  }

  private getNameOfState(abbreviation: string) {
    let result = ProvincesOfCA.find(x => x.abbreviation === abbreviation)?.name ??
                 StatesOfUS.find(x => x.abbreviation === abbreviation)?.name;

    return result ?? null;
  }

  private addressIsEmpty(civicAddress: CivicAddress): boolean {
    if(civicAddress) {
      return this.allPropertiesAreNullOrEmpty(civicAddress);
    }
  }

  private allPropertiesAreNullOrEmpty(obj: CivicAddress): boolean {
    return Object.values(obj).every((val) => val === '' || val === null || val === undefined);
  }

  private capitalizeFirstLetter() {
    if(this.id) {
      this.capitalizedId = this.id.charAt(0).toUpperCase() + this.id.slice(1);
    }
  }
}
