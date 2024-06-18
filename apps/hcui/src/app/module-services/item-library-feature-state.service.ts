import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/item-library/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ItemLibraryFeatureStateService extends StateService {
  featureMigrateLegacyItems$: Observable<boolean>;
  featureTopazUserPricing$: Observable<boolean>;
  isUkLicenseFlag$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade) {
    super();

    this.featureMigrateLegacyItems$ = this.licenseFacade.featureMigrateLegacyItems$;
    this.featureTopazUserPricing$ = this.licenseFacade.featureTopazUserPricing$;
    this.isUkLicenseFlag$ = this.licenseFacade.isUkLicenseFlag$;
  }
}
