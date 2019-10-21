import { Component, OnInit, Input } from '@angular/core';
import { TakeoffFacade, EstimatesFacade, Currency } from '@hcworkspace/persist';

@Component({
  selector: 'mep-ticksheet-totals',
  templateUrl: './ticksheet-totals.component.html',
  styleUrls: ['./ticksheet-totals.component.css']
})
export class TicksheetTotalsComponent implements OnInit {
  @Input() align;
  footerPriceTotal$ = this.takeoffFacade.footerPriceTotal$;
  footerLaborTotal$ = this.takeoffFacade.footerLaborTotal$;
  currency$ = this.estimateFacade.currency$;
  constructor(private takeoffFacade: TakeoffFacade, private estimateFacade: EstimatesFacade) {}

  ngOnInit() {}
}
