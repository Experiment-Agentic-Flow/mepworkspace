import { Component, OnInit, Input } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Observable } from 'rxjs';
import { TakeoffFacade } from '@hcworkspace/hcui/legacy/takeoff/data-access';

@Component({
  selector: 'mep-ticksheet-totals',
  templateUrl: './ticksheet-totals.component.html',
  styleUrls: ['./ticksheet-totals.component.scss'],
})
export class TicksheetTotalsComponent implements OnInit {
  @Input() align;
  @Input() currencySymbol$: Observable<string>;
  @Input() fullScreenTicksheet: boolean;
  footerPriceTotal$ = this.takeoffFacade.footerPriceTotal$;
  footerLaborTotal$ = this.takeoffFacade.footerLaborTotal$;
  constructor(private takeoffFacade: TakeoffFacade, private estimateFacade: EstimatesFacade) {}

  ngOnInit() {}
}
