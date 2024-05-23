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

describe('Estimates Wbs Guard', () => {
  let subject: EstimateWbsGuard;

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
      selectedIndustries: [],
    };

    const wbsStateServiceStub: WbsStateService = <any>{
      get featureProFixedWBS$() {
        return of([false]);
      },
      get companySettings$() {
        return of(companySettings);
      },
      get featureHvacIndustry$() {
        return of([true]);
      },
    };

    const wbsFacadeStub: WbsFacade = <any>{
      getCompanyCategories() {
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
        redirectTo: 'estimates',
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
        estimateWbsGuard: { redirectTo: 'estimates' },
      },
    };

    estimatesFacade.selectedEstimate$ = of(undefined);
    subject.canActivate(next).subscribe((result) => emits.push(result));

    expect(emits).toEqual([true]);
  });

  [{proWbs: true, hvac: true},{proWbs: true, hvac: false},{proWbs: false, hvac: true},{proWbs: false, hvac: false}].forEach((featureEnabled) =>
    it('should activate, when estimate not contain company wbs', () => {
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
        selectedIndustries: [
          DiscriminatorIndustry.Electrical,
          DiscriminatorIndustry.HVAC,
          DiscriminatorIndustry.Mechanical,
        ],
      };

      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(of(companySettings));
      spyOnProperty(wbsStateService, 'featureProFixedWBS$').and.returnValue(of(featureEnabled.proWbs));
      spyOnProperty(wbsStateService, 'featureHvacIndustry$').and.returnValue(of(featureEnabled.hvac));

      const wbsFacade = TestBed.inject(WbsFacade);
      spyOn(wbsFacade, 'getCompanyCategories').and.returnValue(of(companyCategories));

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
          estimateWbsGuard: { redirectTo: 'estimates' },
        },
      };

      subject.canActivate(next).subscribe((result) => emits.push(result));

      expect(emits).toEqual([true]);
    })
  );

  [true, false].forEach((hvacEnabled) =>
    it('should redirect, when estimate contain company wbs', () => {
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
        selectedIndustries: [
          DiscriminatorIndustry.Electrical,
          DiscriminatorIndustry.HVAC,
          DiscriminatorIndustry.Mechanical,
        ],
      };

      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(of(companySettings));
      spyOnProperty(wbsStateService, 'featureProFixedWBS$').and.returnValue(of(true));
      spyOnProperty(wbsStateService, 'featureHvacIndustry$').and.returnValue(of(hvacEnabled));

      const wbsFacade = TestBed.inject(WbsFacade);
      spyOn(wbsFacade, 'getCompanyCategories').and.returnValue(of(companyCategories));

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
          estimateWbsGuard: { redirectTo: 'estimates' },
        },
      };

      subject.canActivate(next).subscribe((result) => emits.push(result));

      spyOn(subject, 'buildTree').and.callFake(() => expected$);

      expect(subject.canActivate(next)).toBeObservable(expected$);
    })
  );

  using
    .cases([
      {
        data: undefined,
      },
      {
        data: {
          estimateWbsGuard: undefined,
        },
      },
      {
        data: {
          estimateWbsGuard: { redirectTo: undefined },
        },
      },
    ])
    .it('should not activate, when next data is undefined', (next: ActivatedRouteSnapshot) => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      const emits = [];

      estimatesFacade.selectedEstimate$ = of(undefined);
      subject.canActivate(next).subscribe((result) => emits.push(result));

      expect(emits).toEqual([true]);
    });
});
