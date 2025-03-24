import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, GuardResult, Router, UrlTree } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { MockService } from 'ng-mocks';
import { firstValueFrom, Observable, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { canActivateGraphicalOrEstimateTakeoff } from './graphical-or-estimate-takeoff.guard';

describe('canActivateGraphicalOrEstimateTakeoff', () => {
  let hcuiEstimateFacade: HcuiEstimatesFacade;
  let stateService: StateService;

  beforeEach(() => {
    const routerStub = MockService(Router, {
      parseUrl: (url) => {
        return {
          toString: () => url,
        } as UrlTree;
      },
    });

    stateService = MockService(StateService, {
      allActiveDrawings$: of([]),
    });

    hcuiEstimateFacade = MockService(HcuiEstimatesFacade, {
      selectedEstimate$: of(undefined),
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: routerStub },
        { provide: StateService, useValue: stateService },
        { provide: HcuiEstimatesFacade, useValue: hcuiEstimateFacade },
      ],
    });
  });

  describe('routing decisions when estimate is version 2 and navigating to /estimate-takeoff', () => {
    it('should redirect to /graphical-takeoff if estimate is version 2 but there are digital drawings', async () => {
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

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateGraphicalOrEstimateTakeoff(next, undefined) as Observable<GuardResult>)
      );

      expect((result as UrlTree).toString()).toEqual('graphical-takeoff');
    });

    it('should activate route if estimate is version 2 and there are no digital drawings', async () => {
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

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateGraphicalOrEstimateTakeoff(next, undefined) as Observable<GuardResult>)
      );

      expect(result).toBe(true);
    });
  });

  describe('routing decisions when estimate is version 2 and navigating to /graphical-takeoff', () => {
    it('should redirect to /estimate-takeoff if estimate is version 2 but there are no digital drawings', async () => {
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

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateGraphicalOrEstimateTakeoff(next, undefined) as Observable<GuardResult>)
      );

      expect((result as UrlTree).toString()).toEqual('estimate-takeoff/search');
    });

    it('should activate route if estimate is version 2 and there are digital drawings', async () => {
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

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateGraphicalOrEstimateTakeoff(next, undefined) as Observable<GuardResult>)
      );

      expect(result).toBe(true);
    });
  });
});
