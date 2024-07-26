import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({ providedIn: 'root' })
export class ContentProvidersStateService extends StateService {
  selectedEstimate$: Observable<Estimate>;
  isUkLicense$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  isLicenseLoaded$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  isFlagsLoaded$: Observable<boolean>;
  laborUnits$: Observable<LaborUnits>;
  featureAssemblyItemsEnhancements$: Observable<boolean>;

  constructor(licenseFacade: LicenseFacade, estimateFacade: EstimatesFacade, private featureFlagsApi: FeatureFlagsApi) {
    super();
    this.isUkLicense$ = featureFlagsApi.isUkLicenseFlag$;
    this.isEUContent$ = featureFlagsApi.isEUContent$;
    this.selectedEstimate$ = estimateFacade.selectedEstimate$;
    this.isLicenseLoaded$ = licenseFacade.loaded$;
    this.featureFlagData$ = featureFlagsApi.featureFlagData$;
    this.isFlagsLoaded$ = featureFlagsApi.flagsLoaded$;
    this.featureAssemblyItemsEnhancements$ = featureFlagsApi.featureAssemblyItemsEnhancements$;
    this.laborUnits$ = estimateFacade.selectedEstimate$.pipe(
      map((selectedEstimate) =>
        !selectedEstimate?.laborUnits || selectedEstimate.laborUnits == LaborUnits.UKLabour
          ? LaborUnits.TrimbleLabor
          : selectedEstimate.laborUnits
      )
    );
  }
}
