import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/estimates/feature';
import { CompanySettings, MeasurementUnits, Region } from '@hcworkspace/data-models/estimate-models';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { McaaAuthDetails } from '@hcworkspace/hcui/mcaa/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { Drawing, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { pluck } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class EstimatesStateService extends StateService {
  allDrawings$: Observable<Drawing[]>;
  isUkLicense$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  featureScheduleItems$: Observable<boolean>;
  featureProjects$: Observable<boolean>;
  featureMCAALabor$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  region$: Observable<Region>;
  userName$: Observable<string>;
  isAuthenticated$: Observable<boolean>;
  regionLocales: Record<Region, string>;
  companySettings$: Observable<CompanySettings>;
  mcaaAuthDetails$: Observable<McaaAuthDetails>;
  estimateWbsReferenceTrees$?: Observable<WbsReferenceData[]>;
  selectedProjectId$: Observable<string>;
  allUserProjects$: Observable<any>;
  defaultMeasurementUnits$: Observable<MeasurementUnits>;
  isFeatureProWbsEnabled$: Observable<boolean>;

  constructor(
    licenseFacade: LicenseFacade,
    mepAuthenticateFacade: MepAuthenticateFacade,
    appSettingsFacade: ApplicationSettingsFacade,
    private drawingFacade: DrawingsFacade
  ) {
    super();
    this.isUkLicense$ = licenseFacade.isUkLicenseFlag$;
    this.isCHLicense$ = licenseFacade.isCHLicenseFlag$;
    this.featureScheduleItems$ = licenseFacade.featureScheduleItems$;
    this.featureMCAALabor$ = licenseFacade.featureMCAALabor$;
    this.isEUContent$ = licenseFacade.isEUContent$;
    this.featureFlagData$ = licenseFacade.featureFlagData$;
    this.featureProjects$ = licenseFacade.featureProjects$;
    this.isAuthenticated$ = mepAuthenticateFacade.isAuthenticated$;
    this.userName$ = mepAuthenticateFacade.userName$;
    this.companySettings$ = appSettingsFacade.companySettings$;
    this.allDrawings$ = this.drawingFacade.allDrawings$;
    this.defaultMeasurementUnits$ = appSettingsFacade.companySettings$.pipe(
      pluck('estimationSettings', 'defaultMeasurementUnits')
    );
  }

  resetUnassignedScheduleItems() {}

  resetLastUserWbsNode() {}

  setProjectId(projectId: string) {}

  resetUsedWorkBreakdowns() {}
}
