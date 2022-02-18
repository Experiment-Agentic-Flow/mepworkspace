import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/estimates/feature';
import { CompanySettings, MeasurementUnits, Region } from '@hcworkspace/data-models/estimate-models';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { McaaAuthDetails } from '@hcworkspace/hcui/mcaa/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { Drawing, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { environment } from '../../environments/environment';
import { map, pluck } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class EstimatesStateService extends StateService {
  allDrawings$: Observable<Drawing[]>;
  applicationId$: Observable<string>;
  isUkLicense$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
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
  selectedProjectId$ = of(null);
  allUserProjects$: Observable<any>;
  defaultMeasurementUnits$: Observable<MeasurementUnits>;
  featureCreateJobs$: Observable<boolean>;

  constructor(
    licenseFacade: LicenseFacade,
    mepAuthenticateFacade: MepAuthenticateFacade,
    appSettingsFacade: ApplicationSettingsFacade,
    private drawingFacade: DrawingsFacade
  ) {
    super();
    const environmentFeatures = environment.features;
    this.isUkLicense$ = licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_UKLicense));
    this.isCHLicense$ = licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_SwissLicense));
    this.featureMCAALabor$ = licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_MCAA_Labor));
    this.isEUContent$ = licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_UKLicense || data.TruEst_SwissLicense));
    this.featureFlagData$ = licenseFacade.featureFlagData$;
    this.isAuthenticated$ = mepAuthenticateFacade.isAuthenticated$;
    this.userName$ = mepAuthenticateFacade.userName$;
    this.companySettings$ = appSettingsFacade.companySettings$;
    this.allDrawings$ = this.drawingFacade.allDrawings$;
    this.defaultMeasurementUnits$ = appSettingsFacade.companySettings$.pipe(
      pluck('estimationSettings', 'defaultMeasurementUnits')
    );
    this.featureCreateJobs$ = licenseFacade.featureFlagData$.pipe(map((data) => data.LC_CreateJobs || environmentFeatures.createJobs));
    this.applicationId$ = of(environment.applicationId);
  }

  setProjectId(projectId: string) {}

  resetUsedWorkBreakdowns() {}
}
