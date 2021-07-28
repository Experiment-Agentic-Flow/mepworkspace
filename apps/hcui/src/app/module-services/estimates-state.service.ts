import { Inject, Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/estimates/feature';
import {
  CompanySettings,
  FeatureToggleData,
  Region,
  WbsNode,
} from '@hcworkspace/data-models/estimate-models';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
  ApplicationSettingsFacade,
} from '@hcworkspace/application-settings';
import { McaaAuthDetails, McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { Drawing, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';

@Injectable({ providedIn: 'root' })
export class EstimatesStateService extends StateService {
  allDrawings$: Observable<Drawing[]>;
  isUkLicense$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  featureScheduleItems$: Observable<boolean>;
  featureMCAALabor$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  featureNewApplicationNavigation$: Observable<boolean>;
  region$: Observable<Region>;
  userName$: Observable<string>;
  isAuthenticated$: Observable<boolean>;
  regionLocales: Record<Region, string>;
  companySettings$: Observable<CompanySettings>;
  mcaaAuthDetails$: Observable<McaaAuthDetails>;
  featureWBS$: Observable<boolean>;

  constructor(
    licenseFacade: LicenseFacade,
    applicationSettingsFacade: ApplicationSettingsFacade,
    appSettingsFacade: ApplicationSettingsFacade,
    mcaaFacade: McaaFacade,
    mepAuthenticateFacade: MepAuthenticateFacade,
    private scheduleItemsFacade: ScheduleItemsFacade,
    private wbsFacade: WbsFacade,
    private drawingFacade:DrawingsFacade,
    @Inject(ApplicationSettingsConfigService) appSettingsConfig: ApplicationSettingsConfig
  ) {
    super();
    this.isUkLicense$ = licenseFacade.isUkLicenseFlag$;
    this.isCHLicense$ = licenseFacade.isCHLicenseFlag$;
    this.featureScheduleItems$ = licenseFacade.featureScheduleItems$;
    this.featureMCAALabor$ = licenseFacade.featureMCAALabor$;
    this.isEUContent$ = licenseFacade.isEUContent$;
    this.featureFlagData$ = licenseFacade.featureFlagData$;
    this.featureNewApplicationNavigation$ = licenseFacade.featureNewApplicationNavigation$;
    this.region$ = applicationSettingsFacade.region$;
    this.mcaaAuthDetails$ = mcaaFacade.mcaaAuthDetails$;
    this.isAuthenticated$ = mepAuthenticateFacade.isAuthenticated$;
    this.companySettings$ = appSettingsFacade.companySettings$;
    this.userName$ = mepAuthenticateFacade.userName$;
    this.regionLocales = appSettingsConfig.regionLocales;
    this.featureWBS$ = licenseFacade.featureWBS$;
    this.featureWBS$ = licenseFacade.featureWBS$;
    this.allDrawings$ = this.drawingFacade.allDrawings$
  }

  resetUnassignedScheduleItems() {
    return this.scheduleItemsFacade.resetUnassignedScheduleItems();
  }

  resetLastUserWbsNode() {
    this.wbsFacade.resetLastUserWbsNode();
  }
}
