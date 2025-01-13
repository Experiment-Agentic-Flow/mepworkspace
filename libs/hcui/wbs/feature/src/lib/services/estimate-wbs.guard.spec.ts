import { inject, TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { WbsStateService, WbsFacade, WbsTreeResponse } from '@hcworkspace/hcui/wbs/data-access';
import { hot } from 'jasmine-marbles';
import { using } from 'jasmine-test-cases';
import { of } from 'rxjs';
import { take } from 'rxjs/operators';
import { EstimateWbsGuard } from './estimate-wbs.guard';
import { CompanySettings, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { MockService } from 'ng-mocks';
import { signal } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('Estimates Wbs Guard', () => {
  let subject: EstimateWbsGuard;
  const featureFlagsApiStub = MockService(FeatureFlagsApi,{
    getFlagStatus: () => signal(false),
  });

  beforeEach(() => {
    const estimatesFacadeStub = <any>{};
    const routerStub: Router = <any>{
      parseUrl() {
        return of();
      },
    };
    const region = 'UK';
    const companyCategories = [
      <WbsTreeResponse>{
        forestId: 'forestId',
        id: 'treeId1',
        name: 'WorkBreakdown1',
        industry: DiscriminatorIndustry.Electrical,
        region: region,
      },
    ];
    const companySettings: CompanySettings = <any>{
      region: region,
    };

    const wbsStateServiceStub: WbsStateService = <any>{
      get companySettings$() {
        return of(companySettings);
      },
    };

    const wbsFacadeStub: WbsFacade = <any>{
      getCompanyCategoriesWithoutTier() {
        return of(companyCategories);
      },
    };

    TestBed.configureTestingModule({
      providers: [
        EstimateWbsGuard,
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: WbsStateService, useFactory: () => wbsStateServiceStub },
        { provide: Router, useFactory: () => routerStub },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiStub },
      ],
    });

    subject = TestBed.inject(EstimateWbsGuard);
  });

  it('should inject the guard', inject([EstimateWbsGuard], (guard: EstimateWbsGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await subject.buildTree('url').pipe(take(1)).toPromise();
    expect(tree).toBeTruthy();
  });

  it('should activate, when empty estimate is loaded', async () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const emits = [];
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        redirectTo: 'estimates-fake',
      },
    };

    estimatesFacade.selectedEstimate$ = of(<HcuiEstimate>{});
    subject.canActivate(next).subscribe((result) => emits.push(result));

    expect(emits).toEqual([true]);
  });

  it('should activate, when no estimate loaded', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);

    const emits = [];
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        estimateWbsGuard: { redirectTo: 'estimates-fake' },
      },
    };

    estimatesFacade.selectedEstimate$ = of(undefined);
    subject.canActivate(next).subscribe((result) => emits.push(result));

    expect(emits).toEqual([true]);
  });

  [{ hvac: true }, { hvac: false }].forEach((featureEnabled) =>
    it('should activate, when estimate not contain company wbs', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const region = 'UK';
      const companyCategories = [
        <WbsTreeResponse>{
          forestId: 'forestId',
          id: 'treeId1',
          name: 'WorkBreakdown1',
          industry: DiscriminatorIndustry.Electrical,
          region: region,
        },
        <WbsTreeResponse>{
          forestId: 'forestId',
          id: 'treeId2',
          name: 'WorkBreakdown2',
          industry: DiscriminatorIndustry.Electrical,
          region: region,
        },
        <WbsTreeResponse>{
          forestId: 'forestId',
          id: 'treeId3',
          name: 'WorkBreakdown3',
          industry: DiscriminatorIndustry.HVAC,
          region: region,
        },
      ];
      const companySettings: CompanySettings = <any>{
        region: region,
      };

      const wbsStateService = TestBed.inject(WbsStateService);
      jest.spyOn(wbsStateService, 'companySettings$', 'get').mockReturnValue(of(companySettings));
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

      const emits = [];

      const next: ActivatedRouteSnapshot = <any>{
        data: {
          estimateWbsGuard: { redirectTo: 'estimates-fake' },
        },
      };

      subject.canActivate(next).subscribe((result) => emits.push(result));

      expect(emits).toEqual([true]);
    })
  );

  [true, false].forEach((hvacEnabled) =>
    it('should redirect, when estimate contain company wbs', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const region = 'UK';
      const companyCategories = [
        <WbsTreeResponse>{
          forestId: 'forestId',
          id: 'treeId1',
          name: 'WorkBreakdown1',
          industry: DiscriminatorIndustry.Electrical,
          region: region,
        },
        <WbsTreeResponse>{
          forestId: 'forestId',
          id: 'treeId2',
          name: 'WorkBreakdown2',
          industry: DiscriminatorIndustry.Electrical,
          region: region,
        },
        <WbsTreeResponse>{
          forestId: 'forestId',
          id: 'treeId3',
          name: 'WorkBreakdown3',
          industry: DiscriminatorIndustry.HVAC,
          region: region,
        },
      ];
      const companySettings: CompanySettings = <any>{
        region: region,
      };

      const wbsStateService = TestBed.inject(WbsStateService);
      jest.spyOn(wbsStateService, 'companySettings$', 'get').mockReturnValue(of(companySettings));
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

      const emits = [];
      const expected$ = hot('d|', { d: 'test/test' });
      const next: ActivatedRouteSnapshot = <any>{
        data: {
          estimateWbsGuard: { redirectTo: 'estimates-fake' },
        },
      };

      subject.canActivate(next).subscribe((result) => emits.push(result));

      jest.spyOn(subject, 'buildTree').mockImplementation(() => expected$);

      expect(subject.canActivate(next)).toBeObservable(expected$);
    })
  );

  test.each([
    { data: undefined },
    { data: { estimateWbsGuard: undefined } },
    { data: { estimateWbsGuard: { redirectTo: undefined } } },
  ])('should not activate, when next data is undefined', (next: Partial<ActivatedRouteSnapshot>) => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const emits = [];

    estimatesFacade.selectedEstimate$ = of(undefined);
    const guard = TestBed.inject(EstimateWbsGuard);
    guard.canActivate(next as ActivatedRouteSnapshot).subscribe((result) => emits.push(result));

    expect(emits).toEqual([true]);
  });
});
