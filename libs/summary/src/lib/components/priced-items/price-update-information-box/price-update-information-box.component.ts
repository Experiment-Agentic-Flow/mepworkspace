import { Component, EventEmitter, Output } from '@angular/core';
import { StateService } from '../../../application-services/state.service';
import { SummaryFacade } from '../../../+state/summary.facade';
import { map, filter, distinctUntilChanged, tap, delay, delayWhen } from 'rxjs/operators';
import { PriceUpdateStatus } from '../../../models/price-update-status.enum';

@Component({
  selector: 'mep-price-update-information-box',
  templateUrl: './price-update-information-box.component.html',
  styleUrls: ['./price-update-information-box.component.scss'],
})
export class PriceUpdateInformationBoxComponent {

  @Output() updatePricesClicked = new EventEmitter<boolean>();

  priceUpdateDate$ = this.applicationStateService.datePriceUpdateAvailable$;

  isPriceUpdateAvailable$ = this.applicationStateService.isPriceUpdateAvailable$.pipe(filter(Boolean));    

  priceUpdateSuccess$ = this.summaryFacade.summary$.pipe(
    filter((summary) => summary.priceUpdateStatus !== undefined),
    map(summary => summary.priceUpdateStatus === PriceUpdateStatus.Success)
  );

  priceUpdateFailure$ = this.summaryFacade.summary$.pipe(
    filter((summary) => summary.priceUpdateStatus !== undefined),
    map(summary => summary.priceUpdateStatus === PriceUpdateStatus.Failed)
  );

  constructor(private summaryFacade: SummaryFacade, private applicationStateService: StateService) {

  }
}