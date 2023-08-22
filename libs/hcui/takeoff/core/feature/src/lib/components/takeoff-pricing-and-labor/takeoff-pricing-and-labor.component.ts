import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-takeoff-pricing-and-labor',
  templateUrl: './takeoff-pricing-and-labor.component.html',
  styleUrls: ['./takeoff-pricing-and-labor.component.scss'], 
})
export class TakeoffPricingAndLaborComponent implements OnInit {
  @Input() laborColumnCaption: string = null;
  @Input() showLaborQuantity = true;
  @Input() laborIsEditable = false;
  @Input() takeoffForm: FormGroup;
  @Input() pricingIsEditable = false;  
  @Input() currency: string;
  @Input() priceColumnCaption: string = null;
  @Input() showPriceQuantity = true;

  constructor( ) {  }

  ngOnInit(): void { }

  
}
