import { Component, EventEmitter, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";

@Component({
  selector: 'mep-sxui-order-delivery-details',
  templateUrl: './order-delivery-details.component.html',
  styleUrls: ['./order-delivery-details.component.scss']
})
export class OrderDeliveryDetailsComponent implements OnInit {

  @Input() sameAddressIsCheck: EventEmitter<boolean>;

  orderDeliveryForm: FormGroup;
  isShippingForm = false;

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

  constructor(private formBuilder: FormBuilder) { }

  ngOnInit(): void {
    this.setuporderDeliveryForm();
    this.setupFormStatus();
  }

  setuporderDeliveryForm() {
    this.orderDeliveryForm = this.formBuilder.group({
      country: null,
      addressLine1: null,
      addressLine2: null,
      city: null,
      state: null,
      postalCode: null
    });
  }

  setupFormStatus() {
    if(this.sameAddressIsCheck) {
      this.isShippingForm = true;

      this.sameAddressIsCheck.subscribe((event) => {
        if(event === true) {
          this.orderDeliveryForm.disable();
          this.orderDeliveryForm.reset();
        } else {
          this.orderDeliveryForm.enable();
        }
      });
    }
  }
}
