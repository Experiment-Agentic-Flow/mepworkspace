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

@Injectable({ providedIn: 'root' })
export class EstimatesStateService extends StateService {
  allDrawings$: Observable<Drawing[]>;
  isUkLicense$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  featureMCAALabor$: Observable<boolean>;
  featureNECALabor$: Observable<boolean>;  
  isEUContent$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
  region$: Observable<Region>;
  userName$: Observable<string>;
  isAuthenticated$: Observable<boolean>;
  regionLocales: Record<Region, string>;
  companySettings$: Observable<CompanySettings>;
  mcaaAuthDetails$: Observable<McaaAuthDetails>;
  estimateWbsReferenceTrees$?: Observable<WbsReferenceData[]>;
  selectedProject$ = this.projectsFacade.selectedProject$;
  selectedProjectId$ = this.projectsFacade.selectedProjectId$;
  allUserProjects$ = this.projectsFacade.allUserProjects$;
  userId$: Observable<string>;
  trimbleConnectLicenseId$: Observable<string>;
  isProjectsLoaded$: Observable<boolean>;

  constructor(
    licenseFacade: LicenseFacade,
    mepAuthenticateFacade: MepAuthenticateFacade,
    appSettingsFacade: ApplicationSettingsFacade,
    private drawingFacade: DrawingsFacade,
    private projectsFacade: ProjectsFacade
  ) {
    super();

    this.isUkLicense$ = of(false);
    this.isCHLicense$ = of(false);
    this.featureMCAALabor$ = of(false);
    this.isEUContent$ = of(false);
    this.featureFlagData$ = licenseFacade.featureFlagData$;
    this.isAuthenticated$ = mepAuthenticateFacade.isAuthenticated$;
    this.userName$ = mepAuthenticateFacade.userName$;
    this.companySettings$ = appSettingsFacade.applicationSettings$;
    this.allDrawings$ = this.drawingFacade.allDrawings$;
    this.isProjectsLoaded$ = this.projectsFacade.isLoaded$;

  }

  setProjectId(projectId: string) {
    this.projectsFacade.selectProject(projectId);
  }

  loadCustomerProjects(){
    this.projectsFacade.loadCustomerProjects();
  }
}
