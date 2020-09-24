import { RestEstimateService } from '@hcworkspace/hcui/estimates/data-access';
import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/estimates/feature';
import { FeatureToggleData, Industry, Region } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';

@Injectable({ providedIn: 'root' })
export class EstimatesStateService extends StateService {
  isUkLicense$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  featureScheduleItems$: Observable<boolean>;
  featureMCAALabor$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  hideSystems$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  region$: Observable<Region>;
  industry$: Observable<Industry>;

  constructor(
    licenseFacade: LicenseFacade,
    private estimateService: RestEstimateService,
    private applicationSettingsFacade: ApplicationSettingsFacade
  ) {
    super();
    this.isUkLicense$ = licenseFacade.isUkLicenseFlag$;
    this.isCHLicense$ = licenseFacade.isCHLicenseFlag$;
    this.featureScheduleItems$ = licenseFacade.featureScheduleItems$;
    this.featureMCAALabor$ = licenseFacade.featureMCAALabor$;
    this.isEUContent$ = licenseFacade.isEUContent$;
    this.hideSystems$ = this.estimateService.checkHideSystems();
    this.featureFlagData$ = licenseFacade.featureFlagData$;
    this.region$ = applicationSettingsFacade.region$;
    this.industry$ = applicationSettingsFacade.industry$;
  }
}
