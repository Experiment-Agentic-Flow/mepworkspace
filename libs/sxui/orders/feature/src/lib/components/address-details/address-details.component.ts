import { Component, OnInit } from "@angular/core";

@Component({
  selector: 'mep-address-details',
  templateUrl: './address-details.component.html',
  styleUrls: ['./address-details.component.scss'],
})
export class AddressDetailsComponent implements OnInit {

  deliveryMethods = ['delivery', 'pickup'];

  constructor() {
  }

  ngOnInit() {
  }

}
