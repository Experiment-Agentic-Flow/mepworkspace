import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output } from "@angular/core";
import { AbstractControl, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { Countries, ProvincesOfCA, StatesOfUS } from "@hcworkspace/shared/legacy/utils-common";
import { CivicAddress, OrderResponse } from "@hcworkspace/sxui/orders/model";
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
  @Input() isSendToERPEnabled: boolean;
  @Input() isDeliveryForm: boolean;
  @Input() sameAddressEvent: EventEmitter<boolean>;

  orderDeliveryForm: FormGroup;
  isSyncSubmitted = false;
  tooltipText: string;
  states: string[];
  countries: string[];
  order: OrderResponse;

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
    this.ordersFacade.order$.pipe(filter((order) => !!order), takeUntil(this.unsubscribe$)).subscribe((order) => {
      this.order = cloneDeep(order);
    });

    this.setupOrderDeliveryForm();
    this.loadInformations();
  }

  ngOnChanges(): void {
    this.setupFormStatus();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  ngAfterViewChecked(){
    this.cdr.detectChanges();
  }

  public submitSyncRequest() {
    this.isSyncSubmitted = true;
    this.validateERPFields();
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
      this.order[this.isDeliveryForm ? 'delivery' : 'billing'] = {
        country: this.countryControl.value,
        address1: this.addressLine1Control.value,
        address2: this.addressLine2Control.value,
        city: this.cityControl.value,
        stateProvince: this.stateControl.value,
        postalCode: this.postalCodeControl.value
      } as CivicAddress;

      this.deliveryDetailsChanged.emit(this.order);
    });
  }

  setupFormStatus() {
    if(this.sameAddressEvent) {
      this.sameAddressEvent.subscribe((event) => {
        if(event === true) {
          this.orderDeliveryForm.disable();
          this.orderDeliveryForm.reset();
        } else {
          this.orderDeliveryForm.enable();
        }
      });
    }
  }

  private loadInformations() {
    if(this.order) {
      this.orderDeliveryForm.patchValue({
        country: this.isDeliveryForm ? this.order.delivery.country : this.order.billing.country,
        addressLine1: this.isDeliveryForm ? this.order.delivery.address1 : this.order.billing.address1,
        addressLine2: this.isDeliveryForm ? this.order.delivery.address2 : this.order.billing.address2,
        city: this.isDeliveryForm ? this.order.delivery.city : this.order.billing.city,
        state: this.isDeliveryForm ? this.order.delivery.stateProvince : this.order.billing.stateProvince,
        postalCode: this.isDeliveryForm ? this.order.delivery.postalCode : this.order.billing.postalCode
      });
    }
  }

  private validateERPFields() {
    this.countryControl.updateValueAndValidity();
    this.addressLine1Control.updateValueAndValidity();
    this.addressLine2Control.updateValueAndValidity();
    this.cityControl.updateValueAndValidity();
    this.stateControl.updateValueAndValidity();
    this.postalCodeControl.updateValueAndValidity();
  }
}
