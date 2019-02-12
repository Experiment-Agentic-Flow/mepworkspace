import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'mep-final-pricing',
  templateUrl: './final-pricing.component.html',
  styleUrls: ['./final-pricing.component.css']
})
export class FinalPricingComponent implements OnInit {

  @Input() finalPricing;

  constructor() { }

  ngOnInit() {
  }

}
