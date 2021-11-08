import { Inject, Injectable, OnDestroy } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/estimates/feature';
import { FeatureToggleData } from "@hcworkspace/shared/feature-flags/model";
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
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { Drawing, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { pluck, switchMap, takeWhile } from 'rxjs/operators';
import { ProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { combineLatest } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EstimatesStateService extends StateService implements OnDestroy {
  alive = true;
  allDrawings$: Observable<Drawing[]>;
  isUkLicense$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  featureScheduleItems$: Observable<boolean>;
  featureProjects$: Observable<boolean>;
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
  isFeatureProWbsEnabled$: Observable<boolean>;

  constructor(
    applicationSettingsFacade: ApplicationSettingsFacade,
    mcaaFacade: McaaFacade,
    mepAuthenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private scheduleItemsFacade: ScheduleItemsFacade,
    private wbsFacade: WbsFacade,
    private drawingFacade: DrawingsFacade,
    @Inject(ApplicationSettingsConfigService) appSettingsConfig: ApplicationSettingsConfig,
    private projectsFacade: ProjectsFacade
  ) {
    super();
    this.isUkLicense$ = licenseFacade.isUkLicenseFlag$;
    this.isCHLicense$ = licenseFacade.isCHLicenseFlag$;
    this.featureScheduleItems$ = licenseFacade.featureScheduleItems$;
    this.featureMCAALabor$ = licenseFacade.featureMCAALabor$;
    this.isEUContent$ = licenseFacade.isEUContent$;
    this.featureFlagData$ = licenseFacade.featureFlagData$;
    this.featureProjects$ = licenseFacade.featureProjects$;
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
    this.isFeatureProWbsEnabled$ = this.licenseFacade.featureProWBS$;

    this.estimateWbsReferenceTrees$ = combineLatest([
      this.region$,
      this.industry$,
      this.licenseFacade.featureProWBS$,
      this.licenseFacade.featureProFixedWBS$,
    ]).pipe(
      takeWhile(() => this.alive),
      switchMap(([region, industry, featureProWBS, featureProFixedWBS]) => {
        let tier = Tier.Base;

        if (featureProWBS && featureProFixedWBS) {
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
  }

  resetUnassignedScheduleItems() {
    return this.scheduleItemsFacade.resetUnassignedScheduleItems();
  }

  resetLastUserWbsNode() {
    this.wbsFacade.resetLastUserWbsNode();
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
