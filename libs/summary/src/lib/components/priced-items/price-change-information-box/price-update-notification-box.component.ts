import { Component, EventEmitter, Output, AfterViewInit } from '@angular/core';
import { SummaryFacade } from '../../../+state/summary.facade';

@Component({
  selector: 'mep-price-update-notification-box',
  templateUrl: './price-update-notification-box.component.html',
})
export class PriceUpdateNotificationBoxComponent  {
  
  @Output() updatePrices = new EventEmitter<void>();

  priceUpdate$ = this.summaryFacade$.priceUpdate$;

  constructor(private summaryFacade$: SummaryFacade) {
    
  }
}