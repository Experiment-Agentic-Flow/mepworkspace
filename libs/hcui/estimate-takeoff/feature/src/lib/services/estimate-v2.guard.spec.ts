import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { using } from 'jasmine-test-cases';
import { Observable, of } from 'rxjs';
import { EstimateV2Guard } from './estimate-v2.guard';
import { StateService } from '../application-services/state.service';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

describe('EstimateV2Guard', () => {
  let guard: EstimateV2Guard;

  beforeEach(() => {
    const routerStub: Router = <any>{
      parseUrl() {
        return of();
      },
    };

    const stateServiceStub: StateService = <any>{
      allDrawings$: of([]),
    };
    const estimateFacadeStub: HcuiEstimatesFacade = <any>{};
    TestBed.configureTestingModule({
      providers: [
        EstimateV2Guard,
        { provide: Router, useFactory: () => routerStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: HcuiEstimatesFacade, useFactory: () => estimateFacadeStub },
      ],
    });
    guard = TestBed.inject(EstimateV2Guard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should get the url from router when you call buildTree method', () => {
    const estimateShowNewFullScreenTakeoffGuard: EstimateV2Guard = TestBed.inject(EstimateV2Guard);
    const emits = [];

    (estimateShowNewFullScreenTakeoffGuard.buildTree('takeoff') as Observable<UrlTree>).subscribe((result) =>
      emits.push(result)
    );
    expect(emits.length).toEqual(1);
  });

  describe('routing decisions when estimate version is not set or not 2', () => {
    using
      .cases(null, undefined, [1], [3])
      .it('should redirect to old takeoff if there are digital drawings', (versionValue) => {
        const stateService: StateService = TestBed.inject(StateService);
        stateService.allDrawings$ = <any>of([{ isDigitalDrawing: false }, { isDigitalDrawing: true }]);
        const next: ActivatedRouteSnapshot = <any>{
          data: {
            estimateV2Guard: {
              routeOldTicksheet: 'ticksheet',
              routeOldTakeoff: 'takeoff',
              routeEstimateTakeoff: 'estimate-takeoff/search',
              routeGraphicalTakeoff: 'graphical-takeoff',
            },
          },
        };

        const estimate = <Estimate>{
          name: 'estimateName1',
          id: 'estimateId1',
          region: 'CA',
          industry: 'Electrical',
          version: versionValue,
        };
        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        estimatesFacade.selectedEstimate$ = of(estimate);

        const estimateV2Guard: EstimateV2Guard = TestBed.inject(EstimateV2Guard);
        const emits = [];
        const takeoffUrl = new UrlTree();
        const spyOnBuildTree = spyOn(estimateV2Guard, 'buildTree').and.returnValue(of(takeoffUrl));
        (estimateV2Guard.canActivate(next) as Observable<boolean>).subscribe((result) => emits.push(result));

        expect(emits.length).toEqual(1);
        expect(emits[0]).toEqual(takeoffUrl);
        expect(spyOnBuildTree).toHaveBeenCalledWith('takeoff');
      });

    using
      .cases(null, undefined, [1], [3])
      .it('should redirect to old ticksheet if there are no digital drawings', (versionValue) => {
        const stateService: StateService = TestBed.inject(StateService);
        stateService.allDrawings$ = <any>of([{ isDigitalDrawing: false }, { isDigitalDrawing: false }]);
        const next: ActivatedRouteSnapshot = <any>{
          data: {
            estimateV2Guard: {
              routeOldTicksheet: 'ticksheet',
              routeOldTakeoff: 'takeoff',
              routeEstimateTakeoff: 'estimate-takeoff/search',
              routeGraphicalTakeoff: 'graphical-takeoff',
            },
          },
        };

        const estimate = <Estimate>{
          name: 'estimateName1',
          id: 'estimateId1',
          region: 'CA',
          industry: 'Electrical',
          version: versionValue,
        };
        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        estimatesFacade.selectedEstimate$ = of(estimate);

        const estimateV2Guard: EstimateV2Guard = TestBed.inject(EstimateV2Guard);
        const emits = [];
        const takeoffUrl = new UrlTree();
        const spyOnBuildTree = spyOn(estimateV2Guard, 'buildTree').and.returnValue(of(takeoffUrl));
        (estimateV2Guard.canActivate(next) as Observable<boolean>).subscribe((result) => emits.push(result));

        expect(emits.length).toEqual(1);
        expect(emits[0]).toEqual(takeoffUrl);
        expect(spyOnBuildTree).toHaveBeenCalledWith('ticksheet');
      });
  });

  describe('routing decisions when estimate is version 2 and navigating to /estimate-takeoff', () => {
    it('should redirect to /graphical-takeoff if estimate is version 2 but there are digital drawings', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.allDrawings$ = <any>of([{ isDigitalDrawing: false }, { isDigitalDrawing: true }]);
      const next: ActivatedRouteSnapshot = <any>{
        routeConfig: { path: 'estimate-takeoff' },
        data: {
          estimateV2Guard: {
            routeOldTicksheet: 'ticksheet',
            routeOldTakeoff: 'takeoff',
            routeEstimateTakeoff: 'estimate-takeoff/search',
            routeGraphicalTakeoff: 'graphical-takeoff',
          },
        },
      };

      const estimate = <Estimate>{
        name: 'estimateName1',
        id: 'estimateId1',
        region: 'CA',
        industry: 'Electrical',
        version: 2,
      };
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(estimate);

      const estimateV2Guard: EstimateV2Guard = TestBed.inject(EstimateV2Guard);
      const emits = [];
      const takeoffUrl = new UrlTree();
      const spyOnBuildTree = spyOn(estimateV2Guard, 'buildTree').and.returnValue(of(takeoffUrl));
      (estimateV2Guard.canActivate(next) as Observable<boolean>).subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual(takeoffUrl);
      expect(spyOnBuildTree).toHaveBeenCalledWith('graphical-takeoff');
    });

    it('should activate route if estimate is version 2 and there are no digital drawings', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.allDrawings$ = <any>of([{ isDigitalDrawing: false }, { isDigitalDrawing: false }]);
      const next: ActivatedRouteSnapshot = <any>{
        routeConfig: { path: 'estimate-takeoff' },
        data: {
          estimateV2Guard: {
            routeOldTicksheet: 'ticksheet',
            routeOldTakeoff: 'takeoff',
            routeEstimateTakeoff: 'estimate-takeoff/search',
            routeGraphicalTakeoff: 'graphical-takeoff',
          },
        },
      };

      const estimate = <Estimate>{
        name: 'estimateName1',
        id: 'estimateId1',
        region: 'CA',
        industry: 'Electrical',
        version: 2,
      };
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(estimate);

      const estimateV2Guard: EstimateV2Guard = TestBed.inject(EstimateV2Guard);
      const emits = [];
      (estimateV2Guard.canActivate(next) as Observable<boolean>).subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual(true);
    });
  });

  describe('routing decisions when estimate is version 2 and navigating to /graphical-takeoff', () => {
    it('should redirect to /estimate-takeoff if estimate is version 2 but there are no digital drawings', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.allDrawings$ = <any>of([{ isDigitalDrawing: false }, { isDigitalDrawing: false }]);
      const next: ActivatedRouteSnapshot = <any>{
        routeConfig: { path: 'graphical-takeoff' },
        data: {
          estimateV2Guard: {
            routeOldTicksheet: 'ticksheet',
            routeOldTakeoff: 'takeoff',
            routeEstimateTakeoff: 'estimate-takeoff/search',
            routeGraphicalTakeoff: 'graphical-takeoff',
          },
        },
      };

      const estimate = <Estimate>{
        name: 'estimateName1',
        id: 'estimateId1',
        region: 'CA',
        industry: 'Electrical',
        version: 2,
      };
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(estimate);

      const estimateV2Guard: EstimateV2Guard = TestBed.inject(EstimateV2Guard);
      const emits = [];
      const takeoffUrl = new UrlTree();
      const spyOnBuildTree = spyOn(estimateV2Guard, 'buildTree').and.returnValue(of(takeoffUrl));
      (estimateV2Guard.canActivate(next) as Observable<boolean>).subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual(takeoffUrl);
      expect(spyOnBuildTree).toHaveBeenCalledWith('estimate-takeoff/search');
    });

    it('should activate route if estimate is version 2 and there are digital drawings', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.allDrawings$ = <any>of([{ isDigitalDrawing: false }, { isDigitalDrawing: true }]);
      const next: ActivatedRouteSnapshot = <any>{
        routeConfig: { path: 'graphical-takeoff' },
        data: {
          estimateV2Guard: {
            routeOldTicksheet: 'ticksheet',
            routeOldTakeoff: 'takeoff',
            routeEstimateTakeoff: 'estimate-takeoff/search',
            routeGraphicalTakeoff: 'graphical-takeoff',
          },
        },
      };

      const estimate = <Estimate>{
        name: 'estimateName1',
        id: 'estimateId1',
        region: 'CA',
        industry: 'Electrical',
        version: 2,
      };
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(estimate);

      const estimateV2Guard: EstimateV2Guard = TestBed.inject(EstimateV2Guard);
      const emits = [];
      (estimateV2Guard.canActivate(next) as Observable<boolean>).subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual(true);
    });
  });
});
