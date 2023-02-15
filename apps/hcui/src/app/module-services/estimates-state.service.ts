import { Inject, Injectable, OnDestroy } from '@angular/core';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
  ApplicationSettingsFacade,
} from '@hcworkspace/shared/application-settings/data-access';
import {
  CompanySettings,
  DiscriminatorIndustry,
  MeasurementUnits,
  Region,
} from '@hcworkspace/data-models/estimate-models';
import { Tier, WbsTreeFilter } from '@hcworkspace/hcui/wbs/model';
import { StateService } from '@hcworkspace/hcui/estimates/feature';
import { McaaAuthDetails, McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { combineLatest, Observable, of } from 'rxjs';
import { pluck, switchMap, takeWhile } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

@Injectable({ providedIn: 'root' })
export class EstimatesStateService extends StateService implements OnDestroy {
  alive = true;
  allDrawings$: Observable<Drawing[]>;
  applicationId$: Observable<string>;
  isUkLicense$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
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
  allUserProjects$: Observable<any>;
  defaultMeasurementUnits$: Observable<MeasurementUnits>;
  featureCreateJobs$: Observable<boolean> = of(false);
  selectedProject$: Observable<ProjectResponse>;

  constructor(
    applicationSettingsFacade: ApplicationSettingsFacade,
    mcaaFacade: McaaFacade,
    mepAuthenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private wbsFacade: WbsFacade,
    private drawingFacade: DrawingsFacade,
    @Inject(ApplicationSettingsConfigService) appSettingsConfig: ApplicationSettingsConfig,
    private projectsFacade: ProjectsFacade
  ) {
    super();
    this.isUkLicense$ = licenseFacade.isUkLicenseFlag$;
    this.isCHLicense$ = licenseFacade.isCHLicenseFlag$;
    this.featureMCAALabor$ = licenseFacade.featureMCAALabor$;
    this.isEUContent$ = licenseFacade.isEUContent$;
    this.featureFlagData$ = licenseFacade.featureFlagData$;
    this.region$ = applicationSettingsFacade.region$;
    this.industry$ = applicationSettingsFacade.industry$;
    this.mcaaAuthDetails$ = mcaaFacade.mcaaAuthDetails$;
    this.isAuthenticated$ = mepAuthenticateFacade.isAuthenticated$;
    this.companySettings$ = applicationSettingsFacade.applicationSettings$;
    this.userName$ = mepAuthenticateFacade.userName$;
    this.regionLocales = environment.regionLocales;
    this.allDrawings$ = this.drawingFacade.allDrawings$;
    this.selectedProjectId$ = this.projectsFacade.selectedProjectId$;
    this.allUserProjects$ = this.projectsFacade.allUserProjects$;
    this.selectedProject$ = this.projectsFacade.selectedProject$;

    this.estimateWbsReferenceTrees$ = combineLatest([
      this.region$,
      this.industry$,
      this.licenseFacade.featureProFixedWBS$,
    ]).pipe(
      takeWhile(() => this.alive),
      switchMap(([region, industry, featureProFixedWBS]) => {
        let tier = Tier.Base;

        if (featureProFixedWBS) {
          tier = Tier.Pro;
        }

        const wbsFilter: WbsTreeFilter = {
          industry: industry,
          region: region,
          tier: tier,
        };

        return this.wbsFacade.getRegionalWbsReferenceDataByTierAndIndustry(wbsFilter);
      })
    );
    this.defaultMeasurementUnits$ = applicationSettingsFacade.applicationSettings$.pipe(
      pluck('estimationSettings', 'defaultMeasurementUnits')
    );
    this.applicationId$ = of(environment.applicationId);
  }

  setProjectId(projectId: string) {
    this.projectsFacade.selectProject(projectId);
  }

  resetUsedWorkBreakdowns() {
    this.wbsFacade.resetUsedWorkBreakdowns();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
