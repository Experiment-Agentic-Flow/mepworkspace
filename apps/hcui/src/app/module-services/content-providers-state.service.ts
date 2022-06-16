
import { Injectable } from "@angular/core";
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable } from 'rxjs';
import { EstimatesFacade } from "@hcworkspace/shared/estimates/data-access";
import { StateService } from '@hcworkspace/hcui/content-providers/feature'
import { Estimate } from "@hcworkspace/shared/estimates/model";
import { FeatureToggleData } from "@hcworkspace/shared/feature-flags/model";

@Injectable({ providedIn: 'root' })
export class ContentProvidersStateService extends StateService {
  selectedEstimate$: Observable<Estimate>;
  isUkLicense$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  isLicenseLoaded$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>
  isFlagsLoaded$: Observable<boolean>;
  isLengthCountAssembliesEnabled$: Observable<boolean>;
  isSplitPriceLaborEnabled$: Observable<boolean>;

  constructor(licenseFacade: LicenseFacade, estimateFacade: EstimatesFacade) {
    super();
    this.isUkLicense$ = licenseFacade.isUkLicenseFlag$;
    this.isEUContent$ = licenseFacade.isEUContent$;
    this.isCHLicense$ = licenseFacade.isCHLicenseFlag$;
    this.selectedEstimate$ = estimateFacade.selectedEstimate$;
    this.isLicenseLoaded$ = licenseFacade.loaded$;
    this.featureFlagData$ = licenseFacade.featureFlagData$;
    this.isFlagsLoaded$ = licenseFacade.flagsLoaded$;
    this.isLengthCountAssembliesEnabled$ = licenseFacade.featureLengthCountAssemblies$;
    this.isSplitPriceLaborEnabled$ = licenseFacade.featureDevPriceLabourUnit$
  }
}
