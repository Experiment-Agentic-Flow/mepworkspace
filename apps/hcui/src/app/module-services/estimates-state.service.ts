import { Inject, Injectable, OnDestroy } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/estimates/feature';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import {
  CompanySettings,
  DiscriminatorIndustry,
  MeasurementUnits,
  Region,
  Tier,
  WbsTreeFilter,
} from '@hcworkspace/data-models/estimate-models';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
  ApplicationSettingsFacade,
} from '@hcworkspace/application-settings';
import { McaaAuthDetails, McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { Drawing, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { pluck, switchMap, take, takeWhile } from 'rxjs/operators';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { environment } from '../../environments/environment';
import { combineLatest } from 'rxjs';
import { ProjectStatus, SaveProjectConfig } from '@hcworkspace/shared/projects/model';

@Injectable({ providedIn: 'root' })
export class EstimatesStateService extends StateService implements OnDestroy {
  alive = true;
  projectStatus$: Observable<ProjectStatus>;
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
    this.companySettings$ = applicationSettingsFacade.companySettings$;
    this.userName$ = mepAuthenticateFacade.userName$;
    this.regionLocales = appSettingsConfig.regionLocales;
    this.allDrawings$ = this.drawingFacade.allDrawings$;
    this.selectedProjectId$ = this.projectsFacade.selectedProjectId$;
    this.allUserProjects$ = this.projectsFacade.allUserProjects$;
    this.projectStatus$ = this.projectsFacade.projectStatus$;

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
    this.defaultMeasurementUnits$ = applicationSettingsFacade.companySettings$.pipe(
      pluck('estimationSettings', 'defaultMeasurementUnits')
    );
    this.applicationId$ = of(environment.applicationId);
  }

  setProjectId(projectId: string) {
    this.projectsFacade.selectProject(projectId);
  }

  createProject(projectName: string) {
    this.projectsFacade.connectLicenseId$.pipe(take(1)).subscribe((licenseId) => {
      const config: SaveProjectConfig = {
        project: {
          id: null,
          name: projectName,
          description: null,
          startDate: null,
          endDate: null,
          licenseId: licenseId,
        },
        usersToAdd: [],
      };
      this.projectsFacade.createProject(config);
    });
  }

  resetUsedWorkBreakdowns() {
    this.wbsFacade.resetUsedWorkBreakdowns();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
