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

  @Input() isOrderReadonly: boolean;
  @Input() isOrderDraft: boolean;

  @Input() sameAddressEvent: EventEmitter<boolean> = new EventEmitter<boolean>();

  @Input() emailToSupplierCheck: EventEmitter<any> = new EventEmitter<any>();
  @Input() sendOrderEvent: EventEmitter<any> = new EventEmitter<any>();
  @Input() saveCivicAddressEvent: EventEmitter<any> = new EventEmitter<any>();
  @Input() syncOrderEvent: EventEmitter<any> = new EventEmitter<any>();
  @Input() loadCivicAddressEvent: EventEmitter<CivicAddress> = new EventEmitter<CivicAddress>();

  civicAddressForm: FormGroup;
  tooltipText: string;
  states: string[];
  countries: string[];
  isEmailToSupplierCheck = false;
  isSyncSubmitted = false;
  isFormValid = false;

  private unsubscribe$ = new Subject();

  get countryControl() {
    return this.civicAddressForm?.get('country');
  }

  get addressLine1Control() {
    return this.civicAddressForm?.get('addressLine1');
  }

  get addressLine2Control() {
    return this.civicAddressForm?.get('addressLine2');
  }

  get cityControl() {
    return this.civicAddressForm?.get('city');
  }

  get stateControl() {
    return this.civicAddressForm?.get('state');
  }

  get postalCodeControl() {
    return this.civicAddressForm?.get('postalCode');
  }

  constructor(
    private formBuilder: FormBuilder) { }

  ngOnInit(): void {
    this.setupOrderDeliveryForm();
    this.setupFormStatus();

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
      this.isFormValid = event;
    });
  }

  submitSyncOrderEvent() {
    this.syncOrderEvent.subscribe((_) => {
      this.isSyncSubmitted = true;
      this.addValidationRules();
    });
  }

  submitSaveCivicAddressEvent() {
    this.saveCivicAddressEvent.subscribe((event) => {
      this.isFormValid = !(event);
    });
  }

  loadCiviAddressEvent() {
    this.loadCivicAddressEvent.subscribe((civicAddress) => {
      this.loadInformations(civicAddress);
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
    return this.isEmailToSupplierCheck || this.isSyncSubmitted;
  }

  displayErrorMessage() {
    return this.isEmailToSupplierCheck || this.isFormValid;
  }

  addValidationRules() {
    this.countryControl.updateValueAndValidity();
    this.addressLine1Control.updateValueAndValidity();
    this.addressLine2Control.updateValueAndValidity();
    this.cityControl.updateValueAndValidity();
    this.stateControl.updateValueAndValidity();
    this.postalCodeControl.updateValueAndValidity();
  }

  private setupOrderDeliveryForm() {
    this.civicAddressForm = this.formBuilder.group({
      country: [null, [Validators.required, Validators.maxLength(128)]],
      addressLine1: [null, [Validators.required, Validators.maxLength(55)]],
      addressLine2: [null, [Validators.maxLength(55)]],
      city: [null, [Validators.required, Validators.minLength(2), Validators.maxLength(30)]],
      state: [null, [Validators.required]],
      postalCode: [null, [Validators.required, Validators.minLength(5), Validators.maxLength(15)]],
    });

    this.countries = Countries.map(x => x.name);

    this.countryControl.valueChanges.subscribe(val => {
      this.states = val === this.countries[0] ? ProvincesOfCA.map(x => x.name) : StatesOfUS.map(x => x.name);
    });
  }

  private formValueChanges() {
    this.civicAddressForm?.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      let selectedState = ProvincesOfCA.find(x => x.name === this.stateControl.value) ??
        StatesOfUS.find(x => x.name === this.stateControl.value);

      let civicAddress = {
        country: this.countryControl.value,
        address1: this.addressLine1Control.value,
        address2: this.addressLine2Control.value,
        city: this.cityControl.value,
        stateProvince: selectedState?.abbreviation ?? null,
        postalCode: this.postalCodeControl.value
      } as CivicAddress;

      this.civicAddressChanged.emit({updatedCivicAddress: civicAddress });
    });
  }

  private loadInformations(civicAddress: CivicAddress) {
    this.civicAddressForm?.patchValue({
      country: civicAddress.country,
      addressLine1: civicAddress.address1,
      addressLine2: civicAddress.address2,
      city: civicAddress.city,
      state: this.getNameOfState(civicAddress.stateProvince),
      postalCode: civicAddress.postalCode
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
}
