import { TestBed } from '@angular/core/testing';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
  ApplicationSettingsFacade,
} from '@hcworkspace/shared/application-settings/data-access';
import { DiscriminatorIndustry, LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { EstimateLineItemSummaryService } from '@hcworkspace/hcui/summary/data-access';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { BuildingDataSearchService } from '@hcworkspace/hcui/content-provider/building-data/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { EstimatesStateService } from './estimates-state.service';
import { Tier, WbsTreeFilter } from '@hcworkspace/hcui/wbs/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

describe('EstimatesStateService', () => {
  beforeEach(() => {
    const appSettingsConfig: ApplicationSettingsConfig = <any>{
      applicationSettingsURI: 'https://applicationsettingsTest',
      regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
    };

    const licenseFacadeStub: LicenseFacade = <any>{
      get featureProFixedWBS$() {
        return of(false);
      },
      featureFlagData$: of(),
    };

    const appSettingsFacadeStub: ApplicationSettingsFacade = <any>{
      get region$() {
        return EMPTY;
      },
      get industry$() {
        return EMPTY;
      },
      applicationSettings$: of(),
    };

    const projectsFacadeStub: ProjectsFacade = <any>{
      selectedProjectId$: of('123456'),
      get selectedProject$() {
        return EMPTY;
      },
      selectProject() {},
    };

    const wbsFacadeStub: WbsFacade = <any>{
      getRegionalWbsReferenceDataByTierAndIndustry() {},
      resetUsedWorkBreakdowns() {},
    };

    TestBed.configureTestingModule({
      providers: [
        EstimatesStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: McaaFacade, useFactory: () => MockService(McaaFacade) },
        { provide: MepAuthenticateFacade, useFactory: () => MockService(MepAuthenticateFacade) },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: DrawingsFacade, useFactory: () => MockService(DrawingsFacade) },
        { provide: EstimateLineItemSummaryService, useFactory: () => MockService(EstimateLineItemSummaryService) },
        { provide: BuildingDataSearchService, useFactory: () => MockService(BuildingDataSearchService) },
        { provide: ApplicationSettingsConfigService, useFactory: () => appSettingsConfig },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
      ],
    });
  });

  it('should select project', () => {
    const projectsFacade = TestBed.inject(ProjectsFacade);
    const stateService = TestBed.inject(EstimatesStateService);
    spyOn(projectsFacade, 'selectProject');

    stateService.setProjectId('test');

    expect(projectsFacade.selectProject).toHaveBeenCalledWith('test');
  });

  describe('estimateWbsTrees$', () => {
    it('should set estimateWbsReferenceTrees$ with the object returned from getRegionalWbsReferenceDataByTierAndIndustry selector', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      spyOnProperty(appSettingsFacade, 'region$').and.returnValue(of('UK'));
      spyOnProperty(appSettingsFacade, 'industry$').and.returnValue(of('Mechanical' as DiscriminatorIndustry));

      const wbsFacade = TestBed.inject(WbsFacade);
      const expectedWbsTrees = <WbsReferenceData[]>[
        { industry: 'Mechanical', region: 'UK', tier: 'Base', treeId: 'treeId' },
      ];
      const spyOnGetRegionalWbsReferenceData = spyOn(
        wbsFacade,
        'getRegionalWbsReferenceDataByTierAndIndustry'
      ).and.returnValue(of(expectedWbsTrees));

      const subject = TestBed.inject(EstimatesStateService);
      const result = [];
      subject.estimateWbsReferenceTrees$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(expectedWbsTrees);
      expect(spyOnGetRegionalWbsReferenceData).toHaveBeenCalledTimes(1);
    });

    it('should call getRegionalWbsReferenceDataByTierAndIndustry with Tier.Base when featureProFixedWBS is false', () => {
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureProFixedWBS$').and.returnValue(of(false));
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      const industry = DiscriminatorIndustry.Mechanical;
      const region = 'UK';
      spyOnProperty(appSettingsFacade, 'region$').and.returnValue(of(region));
      spyOnProperty(appSettingsFacade, 'industry$').and.returnValue(of(industry));
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const tier = Tier.Base;
      const treeName = 'WorkBreakdown';
      const wbsReferenceDataTree: WbsReferenceData[] = [
        {
          industry: industry,
          region: region,
          tier: tier,
          color: 'red',
          forestId: 'forestId123',
          id: '123',
          treeId: 'treeId',
          treeName: treeName,
        },
      ];
      const spyOnGetRegionalWbsReferenceData = spyOn(
        wbsFacade,
        'getRegionalWbsReferenceDataByTierAndIndustry'
      ).and.returnValue(of(wbsReferenceDataTree));
      const service: EstimatesStateService = TestBed.inject(EstimatesStateService);
      const result = [];
      service.estimateWbsReferenceTrees$.subscribe((res) => result.push(res));
      const expectedWbsTreeFilter: WbsTreeFilter = {
        region: region,
        industry: industry,
        tier: tier,
      };
      expect(spyOnGetRegionalWbsReferenceData).toHaveBeenCalledWith(expectedWbsTreeFilter);
      expect(result[0]).toEqual(wbsReferenceDataTree);
    });

    it('should call getRegionalWbsReferenceDataByTierAndIndustry with Tier.Pro when featureProFixedWBS is true', () => {
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureProFixedWBS$').and.returnValue(of(true));

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      const industry = DiscriminatorIndustry.Mechanical;
      const region = 'UK';
      spyOnProperty(appSettingsFacade, 'region$').and.returnValue(of(region));
      spyOnProperty(appSettingsFacade, 'industry$').and.returnValue(of(industry));

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const tier = Tier.Pro;
      const treeName = 'WorkBreakdown4';
      const wbsReferenceDataTree: WbsReferenceData[] = [
        {
          forestId: 'forestId123',
          id: 'testId',
          industry: industry,
          region: region,
          treeId: 'treeId123',
          treeName: treeName,
          tier: tier,
          color: 'red',
        },
      ];
      const spyOnGetRegionalWbsReferenceData = spyOn(
        wbsFacade,
        'getRegionalWbsReferenceDataByTierAndIndustry'
      ).and.returnValue(of(wbsReferenceDataTree));

      const service: EstimatesStateService = TestBed.inject(EstimatesStateService);
      const result = [];
      service.estimateWbsReferenceTrees$.subscribe((res) => result.push(res));

      const expectedWbsTreeFilter: WbsTreeFilter = {
        region: region,
        industry: industry,
        tier: tier,
      };

      expect(result[0]).toEqual(wbsReferenceDataTree);
      expect(spyOnGetRegionalWbsReferenceData).toHaveBeenCalledWith(expectedWbsTreeFilter);
    });
  });

  it('ngOnDestroy() should set alive to false', () => {
    const subject = TestBed.inject(EstimatesStateService);

    expect(subject.alive).toBeTruthy();

    subject.ngOnDestroy();

    expect(subject.alive).toBeFalsy();
  });

  it('should reset last used workbreakdowns', () => {
    const wbsFacade = TestBed.inject(WbsFacade);
    const stateService = TestBed.inject(EstimatesStateService);
    spyOn(wbsFacade, 'resetUsedWorkBreakdowns');

    stateService.resetUsedWorkBreakdowns();

    expect(wbsFacade.resetUsedWorkBreakdowns).toHaveBeenCalled();
  });

  it('should set selected project', () => {
    const projectResponse: ProjectResponse = <any>{
      id: 'id',
      name: 'project name',
    };
    const projectsFacade = TestBed.inject(ProjectsFacade);
    spyOnProperty(projectsFacade, 'selectedProject$').and.returnValue(of(projectResponse));

    const stateService = TestBed.inject(EstimatesStateService);

    let result: ProjectResponse;
    stateService.selectedProject$.subscribe((selectedProject) => (result = selectedProject));

    expect(result).toEqual(projectResponse);
  });

  [true, false].forEach((testCase) => {
    it('should set featureDevBreadcrumbs$', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureFlagData$ = of({ TruEst_DEV_Breadcrumbs: testCase } as FeatureToggleData);
      const subject: EstimatesStateService = TestBed.inject(EstimatesStateService);

      const emit = [];
      subject.featureDevBreadcrumbs$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testCase);
    });
  });
});
