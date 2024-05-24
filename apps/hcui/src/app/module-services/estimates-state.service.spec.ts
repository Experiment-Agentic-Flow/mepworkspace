import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry, LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { BuildingDataSearchService } from '@hcworkspace/hcui/content-provider/building-data/data-access';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { EstimateLineItemSummaryService } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { Tier } from '@hcworkspace/hcui/wbs/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
  ApplicationSettingsFacade,
} from '@hcworkspace/shared/application-settings/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { EstimatesStateService } from './estimates-state.service';

describe('EstimatesStateService', () => {
  beforeEach(() => {
    const appSettingsConfig: ApplicationSettingsConfig = <any>{
      applicationSettingsURI: 'https://applicationsettingsTest',
      regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' },
    };

    const licenseFacadeStub: LicenseFacade = <any>{
      get featureProFixedWBS$() {
        return of(false);
      },
      get featureEstimateLevelWBS$() {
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
      isLoaded$: of(false),

      get selectedProject$() {
        return EMPTY;
      },
      get connectLicenseId$() {
        return EMPTY;
      },
      selectProject() { },
      loadCustomerProjects() { },
    };

    const wbsFacadeStub: WbsFacade = <any>{
      get customerForestId$() {
        return EMPTY;
      },
      getRegionalWbsReferenceDataByTier() { },
      getRegionalWbsReferenceData() { },
    };

    const mepAuthenticateFacadeStub: MepAuthenticateFacade = <any>{
      get userId$() {
        return EMPTY;
      },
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
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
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
    it('should set estimateWbsReferenceTrees$ with the object returned from getRegionalWbsReferenceDataByTier selector', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      spyOnProperty(appSettingsFacade, 'region$').and.returnValue(of('UK'));

      const wbsFacade = TestBed.inject(WbsFacade);
      const expectedWbsTrees = <WbsReferenceData[]>[
        { industry: 'Mechanical', region: 'UK', tier: 'Base', treeId: 'treeId' },
      ];
      const spyOnGetRegionalWbsReferenceData = spyOn(wbsFacade, 'getRegionalWbsReferenceDataByTier').and.returnValue(
        of(expectedWbsTrees)
      );

      const subject = TestBed.inject(EstimatesStateService);
      const result = [];
      subject.estimateWbsReferenceTrees$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(expectedWbsTrees);
      expect(spyOnGetRegionalWbsReferenceData).toHaveBeenCalledTimes(1);
    });

    it('should call getRegionalWbsReferenceDataByTier with Tier.Base when featureProFixedWBS is false', () => {
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureProFixedWBS$').and.returnValue(of(false));
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      const region = 'UK';
      spyOnProperty(appSettingsFacade, 'region$').and.returnValue(of(region));
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const tier = Tier.Base;
      const treeName = 'WorkBreakdown';
      const wbsReferenceDataTree: WbsReferenceData[] = [
        {
          industry: DiscriminatorIndustry.Electrical,
          region: region,
          tier: tier,
          color: 'red',
          forestId: 'forestId123',
          id: '123',
          treeId: 'treeId',
          treeName: treeName,
        },
        {
          industry: DiscriminatorIndustry.Mechanical,
          region: region,
          tier: tier,
          color: 'red',
          forestId: 'forestId1234',
          id: '1234',
          treeId: 'treeId',
          treeName: treeName,
        },
      ];
      const spyOnGetRegionalWbsReferenceData = spyOn(wbsFacade, 'getRegionalWbsReferenceDataByTier').and.returnValue(
        of(wbsReferenceDataTree)
      );
      const service: EstimatesStateService = TestBed.inject(EstimatesStateService);
      const result = [];
      service.estimateWbsReferenceTrees$.subscribe((res) => result.push(res));

      expect(spyOnGetRegionalWbsReferenceData).toHaveBeenCalledWith(region, tier);
      expect(result[0]).toEqual(wbsReferenceDataTree);
    });

    it('should call getRegionalWbsReferenceDataByTier with Tier.Pro when featureProFixedWBS is true', () => {
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureProFixedWBS$').and.returnValue(of(true));

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      const region = 'UK';
      spyOnProperty(appSettingsFacade, 'region$').and.returnValue(of(region));

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const tier = Tier.Pro;
      const wbsReferenceDataTree: WbsReferenceData[] = [
        {
          forestId: 'forestId123',
          id: 'testId1',
          industry: DiscriminatorIndustry.Mechanical,
          region: region,
          treeId: 'treeId123',
          treeName: 'WorkBreakdown4',
          tier: tier,
          color: 'red',
        },
        {
          forestId: 'forestId123',
          id: 'testId2',
          industry: DiscriminatorIndustry.Electrical,
          region: region,
          treeId: 'treeId1234',
          treeName: 'WorkBreakdown4',
          tier: tier,
          color: 'red',
        },
        {
          forestId: 'forestId123',
          id: 'testId3',
          industry: DiscriminatorIndustry.HVAC,
          region: region,
          treeId: 'treeId12345',
          treeName: 'WorkBreakdown3',
          tier: tier,
          color: 'red',
        },
      ];
      const spyOnGetRegionalWbsReferenceData = spyOn(wbsFacade, 'getRegionalWbsReferenceDataByTier').and.returnValue(
        of(wbsReferenceDataTree)
      );

      const service: EstimatesStateService = TestBed.inject(EstimatesStateService);
      const result = [];
      service.estimateWbsReferenceTrees$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(wbsReferenceDataTree);
      expect(spyOnGetRegionalWbsReferenceData).toHaveBeenCalledWith(region, tier);
    });

    it('should call getRegionalWbsReferenceData when featureEstimateLevelWBS is true', () => {
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureEstimateLevelWBS$').and.returnValue(of(true));
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      const region = 'UK';
      spyOnProperty(appSettingsFacade, 'region$').and.returnValue(of(region));
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const treeName = 'WorkBreakdown';
      const wbsReferenceDataTree: WbsReferenceData[] = [
        {
          industry: DiscriminatorIndustry.Electrical,
          region: region,
          tier: Tier.Base,
          color: 'red',
          forestId: 'forestId123',
          id: '123',
          treeId: 'treeId',
          treeName: treeName,
        },
        {
          industry: DiscriminatorIndustry.Mechanical,
          region: region,
          tier: Tier.Pro,
          color: 'red',
          forestId: 'forestId1234',
          id: '1234',
          treeId: 'treeId',
          treeName: treeName,
        },
      ];
      const spyOnGetRegionalWbsReferenceData = spyOn(wbsFacade, 'getRegionalWbsReferenceData').and.returnValue(
        of(wbsReferenceDataTree)
      );
      const service: EstimatesStateService = TestBed.inject(EstimatesStateService);
      const result = [];
      service.estimateWbsReferenceTrees$.subscribe((res) => result.push(res));

      expect(spyOnGetRegionalWbsReferenceData).toHaveBeenCalledWith(region);
      expect(result[0]).toEqual(wbsReferenceDataTree);
    });
  });

  it('ngOnDestroy() should set alive to false', () => {
    const subject = TestBed.inject(EstimatesStateService);

    expect(subject.alive).toBeTruthy();

    subject.ngOnDestroy();

    expect(subject.alive).toBeFalsy();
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

  it('should set userId', () => {
    const userId: string = 'userId';
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    spyOnProperty(mepAuthenticateFacade, 'userId$').and.returnValue(of(userId));

    const stateService = TestBed.inject(EstimatesStateService);

    let result: string;
    stateService.userId$.subscribe((userId) => (result = userId));

    expect(result).toEqual(userId);
  });

  it('should set trimbleConnectLicenseId', () => {
    const trimbleConnectLicenseId: string = 'trimbleConnectLicenseId1';
    const projectsFacade = TestBed.inject(ProjectsFacade);
    spyOnProperty(projectsFacade, 'connectLicenseId$').and.returnValue(of(trimbleConnectLicenseId));

    const stateService = TestBed.inject(EstimatesStateService);

    let result: string;
    stateService.trimbleConnectLicenseId$.subscribe((licenseId) => (result = licenseId));

    expect(result).toEqual(trimbleConnectLicenseId);
  });

  it('should load customer projects', () => {
    const projectsFacade = TestBed.inject(ProjectsFacade);
    const stateService = TestBed.inject(EstimatesStateService);
    spyOn(projectsFacade, 'loadCustomerProjects');

    stateService.loadCustomerProjects();

    expect(projectsFacade.loadCustomerProjects).toHaveBeenCalled();
  });

  it('should set customerForest$ with the object returned from customerForestId$ selector', () => {
    const wbsFacade = TestBed.inject(WbsFacade);
    const expectedCustomerForest = 'customerForest1';
    spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(expectedCustomerForest));

    const subject = TestBed.inject(EstimatesStateService);
    const result = [];
    subject.customerForest$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedCustomerForest);
  });
});
