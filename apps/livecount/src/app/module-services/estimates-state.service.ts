import { Inject, Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/estimates/feature';
import {
  CompanySettings,
  FeatureToggleData,
  Region,
} from '@hcworkspace/data-models/estimate-models';
import { McaaAuthDetails } from '@hcworkspace/hcui/mcaa/data-access';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

@Injectable({ providedIn: 'root' })
export class EstimatesStateService extends StateService {
  isUkLicense$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  featureScheduleItems$: Observable<boolean>;
  featureMCAALabor$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  region$: Observable<Region>;
  userName$: Observable<string>;
  isAuthenticated$: Observable<boolean>;
  regionLocales: Record<Region, string>;
  companySettings$: Observable<CompanySettings>;
  mcaaAuthDetails$: Observable<McaaAuthDetails>;
  featureWBS$: Observable<boolean>;

  constructor(
    licenseFacade: LicenseFacade,
    mepAuthenticateFacade: MepAuthenticateFacade,
    private scheduleItemsFacade: ScheduleItemsFacade,
  ) {
    super();
    this.isUkLicense$ = licenseFacade.isUkLicenseFlag$;
    this.isCHLicense$ = licenseFacade.isCHLicenseFlag$;
    this.featureScheduleItems$ = licenseFacade.featureScheduleItems$;
    this.featureMCAALabor$ = licenseFacade.featureMCAALabor$;
    this.isEUContent$ = licenseFacade.isEUContent$;
    this.featureFlagData$ = licenseFacade.featureFlagData$;
    this.isAuthenticated$ = mepAuthenticateFacade.isAuthenticated$;
    this.userName$ = mepAuthenticateFacade.userName$;
    this.featureWBS$ = licenseFacade.featureWBS$;
  }

  resetUnassignedScheduleItems() {
    // TODO: decide if LiveCount should consume ScheduleItemsFacade
    return this.scheduleItemsFacade.resetUnassignedScheduleItems();
  }

  resetLastUserWbsNode() {
    // TODO
  }
}
