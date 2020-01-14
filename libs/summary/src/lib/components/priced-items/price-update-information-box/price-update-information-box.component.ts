import { combineLatest } from 'rxjs';
import { ContentDataFacade } from '@hcworkspace/content-data';
import { Component, EventEmitter, Output } from '@angular/core';
import { StateService } from '../../../application-services/state.service';
import { SummaryFacade } from '../../../+state/summary.facade';
import { map, filter } from 'rxjs/operators';
import { PriceUpdateStatus } from '../../../models/price-update-status.enum';
import { LicenseFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-price-update-information-box',
  templateUrl: './price-update-information-box.component.html',
  styleUrls: ['./price-update-information-box.component.scss']
})
export class PriceUpdateInformationBoxComponent {
  @Output() updatePricesClicked = new EventEmitter<boolean>();

  priceUpdateDate$ = combineLatest([
    this.applicationStateService.datePriceUpdateAvailable$,
    this.contentDataFacade.datePriceUpdateAvailable$,
    this.licenseFacade.isUkLicenseFlag$
  ]).pipe(
    map(([datePriceUpdateAvailableBds, datePriceUpdateAvailableLuckins, isUKLicense]) => {
      if (isUKLicense) {
        return datePriceUpdateAvailableLuckins;
      } else {
        return datePriceUpdateAvailableBds;
      }
    })
  );

  isPriceUpdateAvailable$ = combineLatest([
    this.applicationStateService.isPriceUpdateAvailable$,
    this.contentDataFacade.isPriceUpdatesAvailable$,
    this.licenseFacade.isUkLicenseFlag$
  ]).pipe(
    map(([isPriceUpdatesAvailableBds, isPriceUpdatesAvailableLuckins, isUKLicense]) => {
      if (isUKLicense) {
        return isPriceUpdatesAvailableLuckins;
      } else {
        return isPriceUpdatesAvailableBds;
      }
    })
  );

  priceUpdateSuccess$ = this.summaryFacade.priceUpdateStatus$.pipe(
    filter(status => status !== PriceUpdateStatus.Undefined),
    map(status => status === PriceUpdateStatus.Success)
  );

  priceUpdateFailure$ = this.summaryFacade.priceUpdateStatus$.pipe(
    filter(status => status !== PriceUpdateStatus.Undefined),
    map(status => status === PriceUpdateStatus.Failed)
  );

  constructor(
    private summaryFacade: SummaryFacade,
    private applicationStateService: StateService,
    private contentDataFacade: ContentDataFacade,
    private licenseFacade: LicenseFacade
  ) {}
}
