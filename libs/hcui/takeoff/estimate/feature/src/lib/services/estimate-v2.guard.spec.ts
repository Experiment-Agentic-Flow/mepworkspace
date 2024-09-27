import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { EstimateV2Guard } from './estimate-v2.guard';

describe('EstimateV2Guard', () => {
  let guard: EstimateV2Guard;
  let hcuiEstimateFacade: HcuiEstimatesFacade;
  let stateService: StateService;

  beforeEach(() => {
    const routerStub: Router = MockService(Router, {
      parseUrl: jest.fn().mockReturnValue(of()),
    });

    stateService = MockService(StateService, {
      allActiveDrawings$: of([]),
    });

    hcuiEstimateFacade = MockService(HcuiEstimatesFacade, {
      selectedEstimate$: of(undefined),
    });

    TestBed.configureTestingModule({
      providers: [
        EstimateV2Guard,
        { provide: Router, useValue: routerStub },
        { provide: StateService, useValue: stateService },
        { provide: HcuiEstimatesFacade, useValue: hcuiEstimateFacade },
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

  describe('routing decisions when estimate is version 2 and navigating to /estimate-takeoff', () => {
    it('should redirect to /graphical-takeoff if estimate is version 2 but there are digital drawings', () => {
      stateService.allActiveDrawings$ = <any>of([{ isDigitalDrawing: false }, { isDigitalDrawing: true }]);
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
      hcuiEstimateFacade.selectedEstimate$ = of(estimate);

      const estimateV2Guard: EstimateV2Guard = TestBed.inject(EstimateV2Guard);
      const emits = [];
      const takeoffUrl = new UrlTree();
      const spyOnBuildTree = jest.spyOn(estimateV2Guard, 'buildTree').mockReturnValue(of(takeoffUrl));
      (estimateV2Guard.canActivate(next) as Observable<boolean>).subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual(takeoffUrl);
      expect(spyOnBuildTree).toHaveBeenCalledWith('graphical-takeoff');
    });

    it('should activate route if estimate is version 2 and there are no digital drawings', () => {
      stateService.allActiveDrawings$ = <any>of([{ isDigitalDrawing: false }, { isDigitalDrawing: false }]);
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
      hcuiEstimateFacade.selectedEstimate$ = of(estimate);

      const estimateV2Guard: EstimateV2Guard = TestBed.inject(EstimateV2Guard);
      const emits = [];
      (estimateV2Guard.canActivate(next) as Observable<boolean>).subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual(true);
    });
  });

  describe('routing decisions when estimate is version 2 and navigating to /graphical-takeoff', () => {
    it('should redirect to /estimate-takeoff if estimate is version 2 but there are no digital drawings', () => {
      stateService.allActiveDrawings$ = <any>of([{ isDigitalDrawing: false }, { isDigitalDrawing: false }]);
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
      hcuiEstimateFacade.selectedEstimate$ = of(estimate);

      const estimateV2Guard: EstimateV2Guard = TestBed.inject(EstimateV2Guard);
      const emits = [];
      const takeoffUrl = new UrlTree();
      const spyOnBuildTree = jest.spyOn(estimateV2Guard, 'buildTree').mockReturnValue(of(takeoffUrl));
      (estimateV2Guard.canActivate(next) as Observable<boolean>).subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual(takeoffUrl);
      expect(spyOnBuildTree).toHaveBeenCalledWith('estimate-takeoff/search');
    });

    it('should activate route if estimate is version 2 and there are digital drawings', () => {
      stateService.allActiveDrawings$ = <any>of([{ isDigitalDrawing: false }, { isDigitalDrawing: true }]);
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
      hcuiEstimateFacade.selectedEstimate$ = of(estimate);

      const estimateV2Guard: EstimateV2Guard = TestBed.inject(EstimateV2Guard);
      const emits = [];
      (estimateV2Guard.canActivate(next) as Observable<boolean>).subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual(true);
    });
  });
});
