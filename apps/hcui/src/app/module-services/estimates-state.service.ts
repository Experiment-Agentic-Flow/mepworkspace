import { Inject, Injectable } from '@angular/core';
import { AuthFacade, LicenseFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/estimates/feature';
import { CompanySettings, DiscriminatorIndustry, FeatureToggleData, Region } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsConfig, ApplicationSettingsConfigService, ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { McaaAuthDetails, McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';

@Injectable({ providedIn: 'root' })
export class EstimatesStateService extends StateService {
  isUkLicense$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  featureScheduleItems$: Observable<boolean>;
  featureMCAALabor$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  region$: Observable<Region>;
  industry$: Observable<DiscriminatorIndustry>;
  userName$: Observable<string>;
  isAuthenticated$: Observable<boolean>;
  regionLocales: Record<Region, string>;
  companySettings$: Observable<CompanySettings>;
  mcaaAuthDetails$: Observable<McaaAuthDetails>;

  constructor(licenseFacade: LicenseFacade, applicationSettingsFacade: ApplicationSettingsFacade, appSettingsFacade: ApplicationSettingsFacade,
    mcaaFacade: McaaFacade, authFacade: AuthFacade, private scheduleItemsFacade: ScheduleItemsFacade,
    @Inject(ApplicationSettingsConfigService) appSettingsConfig: ApplicationSettingsConfig) {
    super();
    this.isUkLicense$ = licenseFacade.isUkLicenseFlag$;
    this.isCHLicense$ = licenseFacade.isCHLicenseFlag$;
    this.featureScheduleItems$ = licenseFacade.featureScheduleItems$;
    this.featureMCAALabor$ = licenseFacade.featureMCAALabor$;
    this.isEUContent$ = licenseFacade.isEUContent$;
    this.featureFlagData$ = licenseFacade.featureFlagData$;
    this.region$ = applicationSettingsFacade.region$;
    this.industry$ = applicationSettingsFacade.industry$;
    this.mcaaAuthDetails$ = mcaaFacade.mcaaAuthDetails$;
    this.isAuthenticated$ = authFacade.isAuthenticated$;
    this.companySettings$ = appSettingsFacade.companySettings$;
    this.userName$ = authFacade.userName$;
    this.regionLocales = appSettingsConfig.regionLocales;
  }

  resetUnassignedScheduleItems() {
    return this.scheduleItemsFacade.resetUnassignedScheduleItems();
  }
}
