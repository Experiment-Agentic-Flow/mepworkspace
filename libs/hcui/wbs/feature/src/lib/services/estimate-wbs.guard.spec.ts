import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, GuardResult, Router, UrlTree } from '@angular/router';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { WbsFacade, WbsTreeResponse } from '@hcworkspace/hcui/wbs/data-access';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MockService } from 'ng-mocks';
import { firstValueFrom, Observable, of } from 'rxjs';
import { canActivateEstimateWbs } from './estimate-wbs.guard';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';

describe('canActivateEstimateWbs', () => {
  const featureFlagsApiStub = MockService(FeatureFlagsApi, {
    getFlagStatus: () => signal(false),
  });
  let applicationSettingsApi: ApplicationSettingsApi;

  beforeEach(() => {
    const estimatesFacadeStub = <any>{};
    const routerStub = MockService(Router, {
      parseUrl: (url) => {
        return {
          toString: () => url,
        } as UrlTree;
      },
    });
    const region = 'UK';
    const companyCategories = [
      <WbsTreeResponse>{
        forestId: 'forestId',
        id: 'treeId1',
        name: 'WorkBreakdown1',
        industry: Industry.Electrical,
        region: region,
      },
    ];
    const companySettings: CompanySettings = <any>{
      region: region,
    };

    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      get applicationSettings$() {
        return of(companySettings);
      },
    });

    const wbsFacadeStub: WbsFacade = <any>{
      getCompanyCategoriesWithoutTier() {
        return of(companyCategories);
      },
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: ApplicationSettingsApi, useFactory: () => applicationSettingsApi },
        { provide: Router, useFactory: () => routerStub },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiStub },
      ],
    });
  });

  it('should activate, when empty estimate is loaded', async () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        redirectTo: 'estimates-fake',
      },
    };

    estimatesFacade.selectedEstimate$ = of(<HcuiEstimate>{});

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateEstimateWbs(next, undefined) as Observable<GuardResult>)
    );

    expect(result).toBe(true);
  });

  it('should activate, when no estimate loaded', async () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);

    const next: ActivatedRouteSnapshot = <any>{
      data: {
        estimateWbsGuard: { redirectTo: 'estimates-fake' },
      },
    };

    estimatesFacade.selectedEstimate$ = of(undefined);

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateEstimateWbs(next, undefined) as Observable<GuardResult>)
    );

    expect(result).toBe(true);
  });

  [{ hvac: true }, { hvac: false }].forEach((featureEnabled) =>
    it('should activate, when estimate not contain company wbs', async () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const region = 'UK';
      const companyCategories = [
        <WbsTreeResponse>{
          forestId: 'forestId',
          id: 'treeId1',
          name: 'WorkBreakdown1',
          industry: Industry.Electrical,
          region: region,
        },
        <WbsTreeResponse>{
          forestId: 'forestId',
          id: 'treeId2',
          name: 'WorkBreakdown2',
          industry: Industry.Electrical,
          region: region,
        },
        <WbsTreeResponse>{
          forestId: 'forestId',
          id: 'treeId3',
          name: 'WorkBreakdown3',
          industry: Industry.HVAC,
          region: region,
        },
      ];
      const companySettings: CompanySettings = <any>{
        region: region,
      };

      jest.spyOn(applicationSettingsApi, 'applicationSettings$', 'get').mockReturnValue(of(companySettings));
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(featureEnabled.hvac));

      const wbsFacade = TestBed.inject(WbsFacade);
      jest.spyOn(wbsFacade, 'getCompanyCategoriesWithoutTier').mockReturnValue(of(companyCategories));

      const workBreakdownTreeList = [
        <WorkBreakdownTree>{
          color: 'red',
          id: 'treeIdX',
          name: 'WorkBreakdown',
        },
      ];

      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.selectedEstimate$ = of({
        physicalDrawings: [],
        workBreakdownTreeList: workBreakdownTreeList,
        version: 2,
      } as HcuiEstimate);

      const next: ActivatedRouteSnapshot = <any>{
        data: {
          estimateWbsGuard: { redirectTo: 'estimates-fake' },
        },
      };

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateEstimateWbs(next, undefined) as Observable<GuardResult>)
      );

      expect(result).toBe(true);
    })
  );

  [true, false].forEach((hvacEnabled) =>
    it('should redirect, when estimate contain company wbs', async () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const region = 'UK';
      const companyCategories = [
        <WbsTreeResponse>{
          forestId: 'forestId',
          id: 'treeId1',
          name: 'WorkBreakdown1',
          industry: Industry.Electrical,
          region: region,
        },
        <WbsTreeResponse>{
          forestId: 'forestId',
          id: 'treeId2',
          name: 'WorkBreakdown2',
          industry: Industry.Electrical,
          region: region,
        },
        <WbsTreeResponse>{
          forestId: 'forestId',
          id: 'treeId3',
          name: 'WorkBreakdown3',
          industry: Industry.HVAC,
          region: region,
        },
      ];
      const companySettings: CompanySettings = <any>{
        region: region,
      };

      jest.spyOn(applicationSettingsApi, 'applicationSettings$', 'get').mockReturnValue(of(companySettings));
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(hvacEnabled));

      const wbsFacade = TestBed.inject(WbsFacade);
      jest.spyOn(wbsFacade, 'getCompanyCategoriesWithoutTier').mockReturnValue(of(companyCategories));

      const workBreakdownTreeList = [
        <WorkBreakdownTree>{
          color: 'red',
          id: 'treeId2',
          name: 'WorkBreakdown',
        },
      ];

      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.selectedEstimate$ = of({
        physicalDrawings: [],
        workBreakdownTreeList: workBreakdownTreeList,
        version: 2,
      } as HcuiEstimate);

      const next: ActivatedRouteSnapshot = <any>{
        data: {
          estimateWbsGuard: { redirectTo: 'estimates-fake' },
        },
      };

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateEstimateWbs(next, undefined) as Observable<GuardResult>)
      );

      expect((result as UrlTree).toString()).toEqual('estimates-fake');
    })
  );

  test.each([
    { data: undefined },
    { data: { estimateWbsGuard: undefined } },
    { data: { estimateWbsGuard: { redirectTo: undefined } } },
  ])('should not activate, when next data is undefined', async (next: Partial<ActivatedRouteSnapshot>) => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(undefined);

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateEstimateWbs(next as ActivatedRouteSnapshot, undefined) as Observable<GuardResult>)
    );

    expect(result).toBe(true);
  });
});
