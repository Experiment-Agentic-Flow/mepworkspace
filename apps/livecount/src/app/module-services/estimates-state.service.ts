import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/estimates/feature';
import { CompanySettings, MeasurementUnits, Region } from '@hcworkspace/data-models/estimate-models';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { McaaAuthDetails } from '@hcworkspace/hcui/mcaa/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { environment } from '../../environments/environment';
import { map, pluck } from 'rxjs/operators';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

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
  selectedProject$: Observable<ProjectResponse>;

  constructor(
    licenseFacade: LicenseFacade,
    mepAuthenticateFacade: MepAuthenticateFacade,
    appSettingsFacade: ApplicationSettingsFacade,
    private drawingFacade: DrawingsFacade
  ) {
    super();
    const environmentFeatures = environment.features;
    this.isUkLicense$ = of(false);
    this.isCHLicense$ = of(false);
    this.featureMCAALabor$ = of(false);
    this.isEUContent$ = of(false);
    this.featureFlagData$ = licenseFacade.featureFlagData$;
    this.isAuthenticated$ = mepAuthenticateFacade.isAuthenticated$;
    this.userName$ = mepAuthenticateFacade.userName$;
    this.companySettings$ = appSettingsFacade.applicationSettings$;
    this.allDrawings$ = this.drawingFacade.allDrawings$;
    this.defaultMeasurementUnits$ = appSettingsFacade.applicationSettings$.pipe(
      pluck('estimationSettings', 'defaultMeasurementUnits')
    );
    this.featureCreateJobs$ = licenseFacade.featureFlagData$.pipe(
      map((data) => data.LC_CreateJobs || environmentFeatures.createJobs)
    );
    this.applicationId$ = of(environment.applicationId);
  }

  setProjectId(projectId: string) {}

  resetUsedWorkBreakdowns() {}
}
