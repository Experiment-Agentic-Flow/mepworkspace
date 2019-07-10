import { Component, EventEmitter, Output, AfterViewInit } from '@angular/core';
import { SummaryFacade } from '../../../+state/summary.facade';

@Component({
  selector: 'mep-price-update-information-box',
  templateUrl: './price-update-information-box.component.html',
  styleUrls: ['./price-update-information-box.component.scss'],
})
export class PriceUpdateInformationBoxComponent  {
  
  @Output() updatePricesClicked = new EventEmitter<void>();

  priceUpdate$ = this.summaryFacade$.priceUpdate$;

  constructor(private summaryFacade$: SummaryFacade) {
    
  }
}