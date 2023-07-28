import { Injectable } from '@angular/core';
import { CompanySettings, Region } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '@hcworkspace/hcui/estimates/feature';
import { McaaAuthDetails } from '@hcworkspace/hcui/mcaa/data-access';
import { WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { LivecountConnectLicenseService } from './livecount-connect-license.service';

@Injectable({ providedIn: 'root' })
export class EstimatesStateService extends StateService {
  allDrawings$: Observable<Drawing[]>;
  applicationId$: Observable<string>;
  isUkLicense$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  featureMCAALabor$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  hasProjectsFeatureOnLC$ = this.livecountConnectLicenseService.enableTrimbleConnectProjects$;
  region$: Observable<Region>;
  userName$: Observable<string>;
  isAuthenticated$: Observable<boolean>;
  regionLocales: Record<Region, string>;
  companySettings$: Observable<CompanySettings>;
  mcaaAuthDetails$: Observable<McaaAuthDetails>;
  estimateWbsReferenceTrees$?: Observable<WbsReferenceData[]>;
  featureCreateJobs$: Observable<boolean>;
  featureDevBreadcrumbs$: Observable<boolean>;
  selectedProject$ = this.projectsFacade.selectedProject$;
  selectedProjectId$ = this.projectsFacade.selectedProjectId$;
  allUserProjects$ = this.projectsFacade.allUserProjects$;

  constructor(
    licenseFacade: LicenseFacade,
    mepAuthenticateFacade: MepAuthenticateFacade,
    appSettingsFacade: ApplicationSettingsFacade,
    private drawingFacade: DrawingsFacade,
    private projectsFacade: ProjectsFacade,
    private livecountConnectLicenseService: LivecountConnectLicenseService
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
    this.featureCreateJobs$ = licenseFacade.featureFlagData$.pipe(
      map((data) => data.LC_CreateJobs || environmentFeatures.createJobs)
    );
    this.applicationId$ = of(environment.applicationId);
    this.featureDevBreadcrumbs$ = licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_DEV_Breadcrumbs || environment.features.showBreadcrumbs)
    );
  }

  setProjectId(projectId: string) {
    this.projectsFacade.selectProject(projectId);
  }

  resetUsedWorkBreakdowns() {}
}
