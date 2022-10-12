import { TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { TakeoffGuard } from './takeoff.guard';
import { EMPTY, of } from 'rxjs';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';

describe('Takeoff Guard', () => {
  beforeEach(() => {
    const estimatesFacadeStub = <any>{
      selectedEstimate$: EMPTY,
    };

    const drawingsFacadeStub = <any>{
      allDrawings$: EMPTY,
    };

    const routerStub: Router = <any>{
      parseUrl() {},
    };

    TestBed.configureTestingModule({
      providers: [
        TakeoffGuard,
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: Router, useFactory: () => routerStub },
      ],
    });
  });

  describe('Navigate to Takeoff', () => {
    it('should go to Takeoff while estimate has digital drawings', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(TakeoffGuard);

      estimatesFacade.selectedEstimate$ = of(undefined);

      drawingsFacade.allDrawings$ = of([<any>{ isDigitalDrawing: true }]);

      const next: ActivatedRouteSnapshot = <any>{
        data: {
          redirectTo: 'ticksheet',
        },
      };

      const emits = [];
      subject.canActivate(next).subscribe((result) => emits.push(result));

      expect(emits).toEqual([true]);
    });
  });

  describe('Navigate to Ticksheet', () => {
    it('should go to Ticksheet while estimate has physical drawings', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(TakeoffGuard);
      const router = TestBed.inject(Router);

      estimatesFacade.selectedEstimate$ = of(<any>{
        physicalDrawings: [{ id: 1 }],
      });

      drawingsFacade.allDrawings$ = of([]);

      spyOn(router, 'parseUrl')
        .withArgs('ticksheet')
        .and.returnValue(<UrlTree>{});

      const next: ActivatedRouteSnapshot = <any>{
        data: {
          takeoffGuard: {
            redirectTo: 'ticksheet',
          },
        },
      };

      const emits = [];
      subject.canActivate(next).subscribe((result) => {
        console.log(result);
        emits.push(result);
      });

      expect(emits[0]).toEqual(<UrlTree>{});
    });

    it('should go to Ticksheet while estimate has no digital drawings', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(TakeoffGuard);
      const router = TestBed.inject(Router);

      estimatesFacade.selectedEstimate$ = of(<any>{});

      drawingsFacade.allDrawings$ = of([]);

      spyOn(router, 'parseUrl')
        .withArgs('ticksheet')
        .and.returnValue(<UrlTree>{});

      const next: ActivatedRouteSnapshot = <any>{
        data: {
          takeoffGuard: {
            redirectTo: 'ticksheet',
          },
        },
      };

      const emits = [];
      subject.canActivate(next).subscribe((result) => {
        console.log(result);
        emits.push(result);
      });

      expect(emits[0]).toEqual(<UrlTree>{});
    });
  });
});
