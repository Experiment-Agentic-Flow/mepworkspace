import { combineLatest } from 'rxjs';
import { Component, EventEmitter, Output } from '@angular/core';
import { StateService } from '../../../application-services/state.service';
import { SummaryFacade } from '../../../+state/summary.facade';
import { map, filter } from 'rxjs/operators';
import { PriceUpdateStatus } from '../../../models/price-update-status.enum';

@Component({
  selector: 'mep-price-update-information-box',
  templateUrl: './price-update-information-box.component.html',
  styleUrls: ['./price-update-information-box.component.scss']
})
export class PriceUpdateInformationBoxComponent {
  @Output() updatePricesClicked = new EventEmitter<boolean>();

  constructor(private summaryFacade: SummaryFacade, private applicationStateService: StateService) {}

  priceUpdateDate$ = combineLatest([
    this.applicationStateService.datePriceUpdateAvailable$,
    this.applicationStateService.luckinsDatePriceUpdateAvailable$,
    this.applicationStateService.isEUContent$
  ]).pipe(
    map(([bdsDatePriceUpdateAvailable, luckinsDatePriceUpdateAvailable, isEUContent]) => {
      if (isEUContent) {
        return luckinsDatePriceUpdateAvailable;
      } else {
        return bdsDatePriceUpdateAvailable;
      }
    })
  );

  isPriceUpdateAvailable$ = combineLatest([
    this.applicationStateService.isPriceUpdateAvailable$,
    this.applicationStateService.isLuckinsPriceUpdateAvailable$,
    this.applicationStateService.isEUContent$
  ]).pipe(
    map(([isBdsPriceUpdateAvailable, isLuckinsPriceUpdateAvailable, isEUContent]) => {
      if (isEUContent) {
        return isLuckinsPriceUpdateAvailable;
      } else {
        return isBdsPriceUpdateAvailable;
      }
    })
  );

  bdsPriceUpdateSuccess$ = this.summaryFacade.priceUpdateStatus$.pipe(
    filter(status => status !== PriceUpdateStatus.Undefined),
    map(status => status === PriceUpdateStatus.Success)
  );

  bdsPriceUpdateFailure$ = this.summaryFacade.priceUpdateStatus$.pipe(
    filter(status => status !== PriceUpdateStatus.Undefined),
    map(status => status === PriceUpdateStatus.Failed)
  );

  luckinsPriceUpdateSuccess$ = this.applicationStateService.isLuckinsPriceUpdateSuccess$;

  luckinsPriceUpdateFailure$ = this.applicationStateService.isLuckinsPriceUpdateFailed$;
}
