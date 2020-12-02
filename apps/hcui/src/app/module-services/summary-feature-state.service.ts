import { HideSystemsService } from '../services/hide-systems.service';
import { Injectable } from '@angular/core';

import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';

import { AuthFacade, LicenseFacade } from '@hcworkspace/persist';
import { Estimate, EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/summary/feature';
import { LuckinsFacade } from '@hcworkspace/luckinsmodule';
import { Currency } from '@hcworkspace/utils-common';
import { Contact, ContactsFacade } from '@hcworkspace/shared/contacts/data-access';
import { Drawing } from '@hcworkspace/hcui/drawings/data-access';

@Injectable({ providedIn: 'root' })
export class SummaryFeatureStateService extends StateService {
  datePriceUpdateAvailable$: Observable<Date>;
  isPriceUpdateAvailable$: Observable<Boolean>;
  selectedEstimateId$: Observable<string>;
  userId$: Observable<string>;
  userName$: Observable<string>;
  userEmail$: Observable<string>;
  currency$: Observable<Currency>;
  isUKLicense$: Observable<boolean>;
  luckinsDatePriceUpdateAvailable$: Observable<Date>;
  isLuckinsPriceUpdateAvailable$: Observable<boolean>;
  isLuckinsPriceUpdateSuccess$: Observable<boolean>;
  isLuckinsPriceUpdateFailed$: Observable<boolean>;
  isLuckinsPriceUpdatePending$: Observable<boolean>;
  isLuckinsPriceUpdateUndefined$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  hideSystems$: Observable<boolean>;
  isFeatureContacts$: Observable<boolean>;
  isFeatureNewSummary$: Observable<boolean>;

  contacts$: Observable<Contact[]>;
  selectedEstimate$: Observable<Estimate>;
  drawings$: Observable<Drawing>;

  constructor(
    estimatesFacade: EstimatesFacade,
    authFacade: AuthFacade,
    licenseFacade: LicenseFacade,
    contactsFacade: ContactsFacade,
    private luckinsFacade: LuckinsFacade,
    private hideSystemsService: HideSystemsService
  ) {
    super();
    this.sessionToken$ = authFacade.sessionToken$;
    this.userId$ = authFacade.userId$;
    this.currency$ = estimatesFacade.currency$;
    this.isUKLicense$ = licenseFacade.isUkLicenseFlag$;
    this.isEUContent$ = licenseFacade.isEUContent$;
    this.isCHLicense$ = licenseFacade.isCHLicenseFlag$;
    this.isFeatureContacts$ = licenseFacade.featureContacts$;
    this.hideSystems$ = this.hideSystemsService.checkHideSystems();
    this.isFeatureNewSummary$ = licenseFacade.featureNewSummary$;

    this.luckinsDatePriceUpdateAvailable$ = luckinsFacade.datePriceUpdateAvailable$;
    this.isLuckinsPriceUpdateAvailable$ = luckinsFacade.isPriceUpdatesAvailable$;
    this.isLuckinsPriceUpdateSuccess$ = luckinsFacade.isPriceUpdateSuccess$;
    this.isLuckinsPriceUpdateFailed$ = luckinsFacade.isPriceUpdateFailed$;
    this.isLuckinsPriceUpdateUndefined$ = luckinsFacade.isPriceUpdateUndefined$;
    this.isLuckinsPriceUpdatePending$ = luckinsFacade.isPriceUpdatePending$;

    this.datePriceUpdateAvailable$ = estimatesFacade.selectedEstimates$.pipe(
      take(1),
      map(e => e.datePriceUpdateAvailable)
    );
    this.isPriceUpdateAvailable$ = estimatesFacade.selectedEstimates$.pipe(
      take(1),
      map(e => e.priceUpdateAvailable)
    );

    this.contacts$ = contactsFacade.contacts$;
  }

  luckinsCheckForPriceUpdate() {
    this.luckinsFacade.checkForPriceUpdate();
  }

  luckinsCancelCheckForPriceUpdate() {
    this.luckinsFacade.cancelCheckForPriceUpdate();
  }

  applyPriceUpdateForLuckinsItems() {
    this.luckinsFacade.applyPriceUpdate();
  }
}
