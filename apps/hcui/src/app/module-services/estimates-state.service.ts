import { Inject, Injectable, OnDestroy } from '@angular/core';
import { CompanySettings, DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '@hcworkspace/hcui/estimates/feature';
import { McaaAuthDetails, McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { Tier } from '@hcworkspace/hcui/wbs/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
  ApplicationSettingsFacade,
} from '@hcworkspace/shared/application-settings/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Observable, combineLatest } from 'rxjs';
import { switchMap, takeWhile } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({ providedIn: 'root' })
export class EstimatesStateService extends StateService implements OnDestroy {
  alive = true;
  allActiveDrawings$: Observable<Drawing[]>;
  isUkLicense$: Observable<boolean>;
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
  estimateWbsReferenceTrees$: Observable<WbsReferenceData[]>;
  selectedProjectId$: Observable<string>;
  allUserProjects$: Observable<ProjectResponse[]>;
  selectedProject$: Observable<ProjectResponse>;
  userId$: Observable<string>;
  trimbleConnectLicenseId$: Observable<string>;
  isProjectsLoaded$: Observable<boolean>;
  customerForest$: Observable<string>;
  featureEstimateLevelWBS$: Observable<boolean>;

  constructor(
    applicationSettingsFacade: ApplicationSettingsFacade,
    mcaaFacade: McaaFacade,
    mepAuthenticateFacade: MepAuthenticateFacade,
    private wbsFacade: WbsFacade,
    private drawingFacade: DrawingsFacade,
    @Inject(ApplicationSettingsConfigService) appSettingsConfig: ApplicationSettingsConfig,
    private projectsFacade: ProjectsFacade,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    super();
    this.isUkLicense$ = featureFlagsApi.isUkLicenseFlag$;
    this.featureMCAALabor$ = featureFlagsApi.featureMCAALabor$;
    this.isEUContent$ = featureFlagsApi.isEUContent$;
    this.featureFlagData$ = featureFlagsApi.featureFlagData$;
    this.region$ = applicationSettingsFacade.region$;
    this.industry$ = applicationSettingsFacade.industry$;
    this.mcaaAuthDetails$ = mcaaFacade.mcaaAuthDetails$;
    this.isAuthenticated$ = mepAuthenticateFacade.isAuthenticated$;
    this.companySettings$ = applicationSettingsFacade.applicationSettings$;
    this.userName$ = mepAuthenticateFacade.userName$;
    this.regionLocales = environment.regionLocales;
    this.allActiveDrawings$ = this.drawingFacade.allActiveDrawings$;
    this.selectedProjectId$ = this.projectsFacade.selectedProjectId$;
    this.allUserProjects$ = this.projectsFacade.allUserProjects$;
    this.selectedProject$ = this.projectsFacade.selectedProject$;
    this.isProjectsLoaded$ = this.projectsFacade.isLoaded$;
    this.featureEstimateLevelWBS$ = featureFlagsApi.featureEstimateLevelWBS$;

    this.estimateWbsReferenceTrees$ = combineLatest([this.region$, this.featureFlagsApi.featureProFixedWBS$, this.featureFlagsApi.featureEstimateLevelWBS$]).pipe(
      takeWhile(() => this.alive),
      switchMap(([region, featureProFixedWBS, featureEstimateLevelWBS]) => {
        if (!featureEstimateLevelWBS) {
          let tier = Tier.Base;

          if (featureProFixedWBS) {
            tier = Tier.Pro;
          }

          return this.wbsFacade.getRegionalWbsReferenceDataByTier(region, tier);
        } else {
          return this.wbsFacade.getRegionalWbsReferenceData(region);
        }
      })
    );
    this.userId$ = mepAuthenticateFacade.userId$;
    this.trimbleConnectLicenseId$ = projectsFacade.connectLicenseId$;
    this.customerForest$ = wbsFacade.customerForestId$;
  }

  setProjectId(projectId: string) {
    this.projectsFacade.selectProject(projectId);
  }

  loadCustomerProjects() {
    this.projectsFacade.loadCustomerProjects();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
