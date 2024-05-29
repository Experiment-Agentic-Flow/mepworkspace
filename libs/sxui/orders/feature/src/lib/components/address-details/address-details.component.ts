import { Component, OnInit } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";

@Component({
  selector: 'mep-address-details',
  templateUrl: './address-details.component.html',
  styleUrls: ['./address-details.component.scss'],
})
export class AddressDetailsComponent implements OnInit {

  deliveryMethods = ['delivery', 'pickup'];
  addressForm: FormGroup;

  constructor() {
  }

  ngOnInit() {
    this.addressForm = new FormGroup({
      deliveryMethod: new FormControl(this.deliveryMethods[0], [Validators.required]),
    });
  }

}
