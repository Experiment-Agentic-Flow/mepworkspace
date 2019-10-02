import { Component, EventEmitter, Output } from '@angular/core';
import { StateService } from '../../../application-services/state.service';
import { SummaryFacade } from '../../../+state/summary.facade';
import { map, filter } from 'rxjs/operators';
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

  priceUpdateSuccess$ = this.summaryFacade.priceUpdateStatus$.pipe(
    filter(status => status !== PriceUpdateStatus.Undefined),
    map(status => status === PriceUpdateStatus.Success)
  );

  priceUpdateFailure$ = this.summaryFacade.priceUpdateStatus$.pipe(
    filter(status => status !== PriceUpdateStatus.Undefined),
    map(status => status === PriceUpdateStatus.Failed)
  );

  constructor(private summaryFacade: SummaryFacade, private applicationStateService: StateService) {

  }
}