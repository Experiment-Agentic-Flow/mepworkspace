import { Component, OnInit, Input } from '@angular/core';
import { TakeoffFacade, EstimatesFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-ticksheet-totals',
  templateUrl: './ticksheet-totals.component.html',
  styleUrls: ['./ticksheet-totals.component.css']
})
export class TicksheetTotalsComponent implements OnInit {
  @Input() align;
  @Input() currencySymbol$: Observable<string>;
  footerPriceTotal$ = this.takeoffFacade.footerPriceTotal$;
  footerLaborTotal$ = this.takeoffFacade.footerLaborTotal$;
  constructor(private takeoffFacade: TakeoffFacade, private estimateFacade: EstimatesFacade) {}

  ngOnInit() {}
}
