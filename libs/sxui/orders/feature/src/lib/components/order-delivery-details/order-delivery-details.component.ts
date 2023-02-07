import { Component } from "@angular/core";
import { FormGroup } from "@angular/forms";

@Component({
  selector: 'mep-sxui-order-delivery-details',
  templateUrl: './order-delivery-details.component.html',
  styleUrls: ['./order-delivery-details.component.scss']
})
export class OrderDeliveryDetailsComponent {

  orderDelivaryForm: FormGroup;

  get countryControl() {
    return this.orderDelivaryForm?.get('country');
  }

  get addtessLine1Control() {
    return this.orderDelivaryForm?.get('addressLine1');
  }

  get addtessLine2Control() {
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

  constructor() { }
}
