import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/content-providers/feature';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

@Injectable({ providedIn: 'root' })
export class ContentProvidersStateService extends StateService {
  selectedEstimate$: Observable<any>;
  isUkLicense$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  isLicenseLoaded$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  isFlagsLoaded$: Observable<boolean>;
  isLengthCountAssembliesEnabled$: Observable<boolean>;
  isSplitPriceLaborEnabled$: Observable<boolean>;

  constructor(licenseFacade: LicenseFacade) {
    super();
    this.isUkLicense$ = of(false);
    this.isEUContent$ = of(false);
    this.isCHLicense$ = of(false);
    this.selectedEstimate$ = of(null);
    this.isLicenseLoaded$ = licenseFacade.loaded$;
    this.featureFlagData$ = licenseFacade.featureFlagData$;
    this.isFlagsLoaded$ = licenseFacade.flagsLoaded$;
    this.isLengthCountAssembliesEnabled$ = of(false);
    this.isSplitPriceLaborEnabled$ = of(false);
  }
}
