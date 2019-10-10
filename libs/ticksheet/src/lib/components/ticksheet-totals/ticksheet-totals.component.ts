import { Component, OnInit, Input } from '@angular/core';
import { TakeoffFacade, EstimatesFacade, Currency } from '@hcworkspace/persist';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-ticksheet-totals',
  templateUrl: './ticksheet-totals.component.html',
  styleUrls: ['./ticksheet-totals.component.css']
})
export class TicksheetTotalsComponent implements OnInit {

  @Input() align;
  footerPriceTotal$ = this.takeoffFacade.footerPriceTotal$;
  footerLaborTotal$ = this.takeoffFacade.footerLaborTotal$;
  currency: Currency;
  constructor(private takeoffFacade: TakeoffFacade, private estimateFacade: EstimatesFacade) { }

  ngOnInit() {
   this.estimateFacade.currency$.pipe(take(1)).subscribe(res => this.currency = res);
  }

}
