import { Component, EventEmitter, Output } from '@angular/core';
import { StateService } from '../../../application-services/state.service';
import { SummaryFacade } from '../../../+state/summary.facade';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-price-update-information-box',
  templateUrl: './price-update-information-box.component.html',
  styleUrls: ['./price-update-information-box.component.scss'],
})
export class PriceUpdateInformationBoxComponent  {
  
  @Output() updatePricesClicked = new EventEmitter<void>();

  priceUpdateDate$ = this.applicationStateService.datePriceUpdateAvailable$;

  isPriceUpdateAvailable$ = this.applicationStateService.isPriceUpdateAvailable$;

  hasPriceUpdateBeenApplied$ = this.summaryFacade.summary$.pipe(map(summary => summary.hasPriceUpdateBeenApplied));

  constructor(private summaryFacade: SummaryFacade, private applicationStateService: StateService) {
    
  }
}