import { getCurrencySymbol } from '@angular/common';
import { Injectable, OnDestroy } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/direct-costs/feature';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Currency } from '@hcworkspace/utils-common';
import { combineLatest, Observable, of } from 'rxjs';
import { filter, map, take, takeWhile } from 'rxjs/operators';
@Injectable({
  providedIn: 'root',
})
export class DirectCostsStateService extends StateService implements OnDestroy {
  alive = true;
  accessToken$: Observable<string>;
  currencySymbol$: Observable<string>;

  isUkLicense: boolean;
  isCHLicense: boolean;

  constructor(private licenseFacade: LicenseFacade, private mepAuthenticateFacade: MepAuthenticateFacade) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;

    combineLatest([this.licenseFacade.isUkLicenseFlag$, this.licenseFacade.isCHLicenseFlag$])
      .pipe( takeWhile(() => this.alive))
      .subscribe(([isUkLicenseFlag, isCHLicenseFlag]) => {
        this.isUkLicense = isUkLicenseFlag;
        this.isCHLicense = isCHLicenseFlag;
        const currency = getCurrencySymbol(this.getCurrencyBasedOnRegion(), 'narrow');
        this.currencySymbol$ = of(currency);
      });
  }

  getCurrencyBasedOnRegion() {
    if (this.isUkLicense) {
      return Currency.GBP.toString();
    } else if (this.isCHLicense) {
      return Currency.CHF.toString();
    }
    return Currency.USD.toString();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
