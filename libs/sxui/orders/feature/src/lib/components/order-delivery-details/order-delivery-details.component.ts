import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { Countries, ProvincesOfCA, StatesOfUS } from "@hcworkspace/shared/legacy/utils-common";
import { CivicAddress, OrderResponse, OrderStatusEnum } from "@hcworkspace/sxui/orders/model";
import { Subject } from "rxjs";
import { filter, takeUntil } from "rxjs/operators";
import cloneDeep from 'lodash/cloneDeep';

@Component({
  selector: 'mep-sxui-order-delivery-details',
  templateUrl: './order-delivery-details.component.html',
  styleUrls: ['./order-delivery-details.component.scss']
})
export class OrderDeliveryDetailsComponent implements OnInit, OnChanges, OnDestroy {

  @Output() deliveryDetailsChanged = new EventEmitter();

  @Input() syncOrderEnabled: boolean;
  @Input() isSyncSubmitted: boolean;
  @Input() isShippingForm: boolean;
  @Input() isSendSubmitted: boolean;
  @Input() sameAddressEvent: EventEmitter<boolean>;
  @Input() isEmailToSupplierEvent: EventEmitter<boolean>;
  @Input() saveOrderEvent: EventEmitter<boolean>;

  orderDeliveryForm: FormGroup;
  tooltipText: string;
  states: string[];
  countries: string[];
  order: OrderResponse;
  isEmailToSupplierCheck = false;
  isSameAddressCheck = false;
  isOrderReadonly = false;
  isDraft = false;
  isBillingValid = true;
  isShippingValid = true;

  private unsubscribe$ = new Subject();

  get countryControl() {
    return this.orderDeliveryForm?.get('country');
  }

  get addressLine1Control() {
    return this.orderDeliveryForm?.get('addressLine1');
  }

  get addressLine2Control() {
    return this.orderDeliveryForm?.get('addressLine2');
  }

  get cityControl() {
    return this.orderDeliveryForm?.get('city');
  }

  get stateControl() {
    return this.orderDeliveryForm?.get('state');
  }

  get postalCodeControl() {
    return this.orderDeliveryForm?.get('postalCode');
  }

  constructor(
    private formBuilder: FormBuilder,
    private cdr: ChangeDetectorRef,
    private ordersFacade: OrdersFacade) { }

  ngOnInit(): void {
    this.setupOrderDeliveryForm();

    this.ordersFacade.order$.pipe(filter((order) => !!order), takeUntil(this.unsubscribe$)).subscribe((order) => {
      this.order = cloneDeep(order);
      this.loadInformations();

      this.isDraft = this.order?.status?.value === OrderStatusEnum.Draft;
      this.isOrderReadonly = this.order?.isDigital && (this.order?.status?.value === OrderStatusEnum.Submitted || this.order?.status?.value === OrderStatusEnum.Resubmitted);
    });

    this.areFormsEmpty();
  }

  ngOnChanges(): void {
    this.setupFormStatus();
    this.isEmailToSupplier();
    this.saveOrder();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  ngAfterViewChecked(){
    this.cdr.detectChanges();
  }

  public submitSyncRequest() {
    this.validateERPFields();
  }

  public saveOrder() {
    this.saveOrderEvent.subscribe((_) => {
      let isBillingFormEmpty = JSON.parse(sessionStorage.getItem('isBillingFormEmpty'));
      let isShippingFormEmpty = JSON.parse(sessionStorage.getItem('isShippingFormEmpty'));

      if(isBillingFormEmpty) {
        sessionStorage.setItem('isBillingFormValid', JSON.stringify(true));
      } else {
        this.validateBillingForm();
      }

      if(isShippingFormEmpty) {
        sessionStorage.setItem('isShippingFormValid', JSON.stringify(true));
      } else {
        this.validateShippingForm();
      }

      this.isBillingValid = JSON.parse(sessionStorage.getItem('isBillingFormValid'));
      this.isShippingValid =JSON.parse(sessionStorage.getItem('isShippingFormValid'));
    });
  }

  public updateTextOfTooltip(event: any) {
    const selectedItem = event.selectedItem;

    this.tooltipText = selectedItem ? selectedItem : "";
  }

  private setupOrderDeliveryForm() {
    this.orderDeliveryForm = this.formBuilder.group({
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

    this.orderDeliveryForm.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      let selectedState = ProvincesOfCA.find(x => x.name === this.stateControl.value) ??
        StatesOfUS.find(x => x.name === this.stateControl.value);

      this.order[this.isShippingForm ? 'delivery' : 'billing'] = {
        country: this.countryControl.value,
        address1: this.addressLine1Control.value,
        address2: this.addressLine2Control.value,
        city: this.cityControl.value,
        stateProvince: selectedState?.abbreviation ?? null,
        postalCode: this.postalCodeControl.value
      } as CivicAddress;

      this.areFormsEmpty();
    });

    this.orderDeliveryForm.statusChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
      this.isShippingValid = this.isBillingValid = true;

      if(this.isShippingForm) {
        let isShippingFormEmpty = JSON.parse(sessionStorage.getItem('isShippingFormEmpty'));

        if(this.isSameAddressCheck || isShippingFormEmpty) {
          sessionStorage.setItem('isShippingFormValid', JSON.stringify(true));
        } else {
          this.validateShippingForm();
        }
      } else {
        this.validateBillingForm();
      }

      let areFormsValid = JSON.parse(sessionStorage.getItem('isShippingFormValid')) && JSON.parse(sessionStorage.getItem('isBillingFormValid'));

      this.deliveryDetailsChanged.emit({updatedOrder: this.order, areFormsValid: areFormsValid});
    });
  }

  setupFormStatus() {
    if(this.sameAddressEvent) {
      this.sameAddressEvent.subscribe((event) => {
        this.isSameAddressCheck = event;

        if(event === true) {
          this.orderDeliveryForm.disable();
          this.orderDeliveryForm.reset();
        } else {
          this.orderDeliveryForm.enable();
        }
      });
    }
  }

  isEmailToSupplier() {
    if(this.isEmailToSupplierEvent) {
      this.isEmailToSupplierEvent.subscribe((event) => {
        this.isEmailToSupplierCheck = event;
      });
    }
  }

  setupRequiredField() {
    return this.syncOrderEnabled || (this.order?.isDigital || this.isEmailToSupplierCheck);
  }

  displayErrorMessage() {
    return this.isSendSubmitted || (this.isShippingForm && !this.isShippingValid) || (!this.isBillingValid && !this.isShippingForm);
  }

  private loadInformations() {
    this.orderDeliveryForm.patchValue({
      country: this.isShippingForm ? this.order.delivery.country : this.order.billing.country,
      addressLine1: this.isShippingForm ? this.order.delivery.address1 : this.order.billing.address1,
      addressLine2: this.isShippingForm ? this.order.delivery.address2 : this.order.billing.address2,
      city: this.isShippingForm ? this.order.delivery.city : this.order.billing.city,
      state: this.isShippingForm ? this.getNameOfState(this.order.delivery.stateProvince) : this.getNameOfState(this.order.billing.stateProvince),
      postalCode: this.isShippingForm ? this.order.delivery.postalCode : this.order.billing.postalCode
    },{ emitEvent: false });

    this.states = this.countryControl.value === this.countries[0] ? ProvincesOfCA.map(x => x.name) : StatesOfUS.map(x => x.name);
  }

  validateERPFields() {
    this.countryControl.updateValueAndValidity();
    this.addressLine1Control.updateValueAndValidity();
    this.addressLine2Control.updateValueAndValidity();
    this.cityControl.updateValueAndValidity();
    this.stateControl.updateValueAndValidity();
    this.postalCodeControl.updateValueAndValidity();
  }

  private allPropertiesAreNullOrEmpty(obj: CivicAddress): boolean {
    return Object.values(obj).every((val) => val === '' || val === null || val === undefined);
  }

  private getNameOfState(abbreviation: string) {
    let result = ProvincesOfCA.find(x => x.abbreviation === abbreviation)?.name ??
                 StatesOfUS.find(x => x.abbreviation === abbreviation)?.name;

    return result ?? null;
  }

  private areFormsEmpty() {
    if(this.isShippingForm){
      let isShippingFormEmpty = this.allPropertiesAreNullOrEmpty(this.orderDeliveryForm.value);
      sessionStorage.setItem('isShippingFormEmpty', JSON.stringify(isShippingFormEmpty));
    } else {
      let isBillingFormEmpty = this.allPropertiesAreNullOrEmpty(this.orderDeliveryForm.value);
      sessionStorage.setItem('isBillingFormEmpty', JSON.stringify(isBillingFormEmpty));
    }
  }

  private validateShippingForm() {
    let isShippingFormValid = this.orderDeliveryForm.status === "DISABLED" || this.orderDeliveryForm.status !== "INVALID";
    sessionStorage.setItem('isShippingFormValid', JSON.stringify(isShippingFormValid));
  }

  private validateBillingForm() {
    let isBillingFormValid = this.orderDeliveryForm.status !== "DISABLED" && this.orderDeliveryForm.status !== "INVALID";
    sessionStorage.setItem('isBillingFormValid', JSON.stringify(isBillingFormValid));
  }
}
