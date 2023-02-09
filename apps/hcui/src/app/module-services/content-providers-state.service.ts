import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ContentProvidersStateService extends StateService {
  selectedEstimate$: Observable<Estimate>;
  isUkLicense$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  isLicenseLoaded$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  isFlagsLoaded$: Observable<boolean>;
  isDiscoveryDrillDownEnabled$: Observable<boolean>;
  isAssembliesDrilldownEnabled$: Observable<boolean>;

  constructor(licenseFacade: LicenseFacade, estimateFacade: EstimatesFacade) {
    super();
    this.isUkLicense$ = licenseFacade.isUkLicenseFlag$;
    this.isEUContent$ = licenseFacade.isEUContent$;
    this.isCHLicense$ = licenseFacade.isCHLicenseFlag$;
    this.selectedEstimate$ = estimateFacade.selectedEstimate$;
    this.isLicenseLoaded$ = licenseFacade.loaded$;
    this.featureFlagData$ = licenseFacade.featureFlagData$;
    this.isFlagsLoaded$ = licenseFacade.flagsLoaded$;

    this.isDiscoveryDrillDownEnabled$ = licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_TopazDiscoveryDrilldowns)
    );

    this.isAssembliesDrilldownEnabled$ = licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_AssembliesDrilldowns)
    );
  }
}
