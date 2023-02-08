import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";

@Component({
  selector: 'mep-sxui-order-delivery-details',
  templateUrl: './order-delivery-details.component.html',
  styleUrls: ['./order-delivery-details.component.scss']
})
export class OrderDeliveryDetailsComponent implements OnInit {

  orderDelivaryForm: FormGroup;

  get countryControl() {
    return this.orderDelivaryForm?.get('country');
  }

  get addressLine1Control() {
    return this.orderDelivaryForm?.get('addressLine1');
  }

  get addressLine2Control() {
    return this.orderDelivaryForm?.get('addressLine2');
  }

  get cityControl() {
    return this.orderDelivaryForm?.get('city');
  }

  get stateControl() {
    return this.orderDelivaryForm?.get('state');
  }

  get postalCodeControl() {
    return this.orderDelivaryForm?.get('postalCode');
  }

  constructor(private formBuilder: FormBuilder) { }

  ngOnInit(): void {
    this.setuporderDelivaryForm();
  }

  setuporderDelivaryForm() {
    this.orderDelivaryForm = this.formBuilder.group({
      country: null,
      addressLine1: null,
      addressLine2: null,
      city: null,
      state: null,
      postalCode: null
    });
  }
}
