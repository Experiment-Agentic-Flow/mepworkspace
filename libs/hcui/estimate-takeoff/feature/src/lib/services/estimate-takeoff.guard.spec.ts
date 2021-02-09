import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { Estimate, EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { using } from 'jasmine-test-cases';
import { Observable, of } from 'rxjs';
import { EstimateTakeoffGuard } from './estimate-takeoff.guard';

describe('EstimateTakeoffGuard', () => {
  let guard: EstimateTakeoffGuard;

  beforeEach(() => {
    const routerStub: Router = <any>{
      parseUrl() {
        return of();
      },
    };

    const drawingFacadeStub: DrawingsFacade = <any>{
      allDrawings$: of([]),
    };
    const licenseFacade: LicenseFacade = <any>{};
    const estimateFacadeStub: EstimatesFacade = <any>{};
    TestBed.configureTestingModule({
      providers: [
        EstimateTakeoffGuard,
        { provide: Router, useFactory: () => routerStub },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
      ],
    });
    guard = TestBed.inject(EstimateTakeoffGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should navigate to takeoff when estimate version is  not 2', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureNewTakeoff$ = of(true);

    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: false }]);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        estimateTakeoffGuard: { redirectTo: 'takeoff' },
      },
    };

    const estimate = <Estimate>{
      name: 'estimateName1',
      id: 'estimateId1',
      region: 'CA',
      industry: 'Electrical',
      version: 1,
    };
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimates$ = of(estimate);

    const estimateTakeoffGuard: EstimateTakeoffGuard = TestBed.inject(EstimateTakeoffGuard);
    const emits = [];
    const takeoffUrl = new UrlTree();
    const spyOnBuildTree = spyOn(estimateTakeoffGuard, 'buildTree').and.returnValue(of(takeoffUrl));
    (estimateTakeoffGuard.canActivate(next) as Observable<boolean>).subscribe((result) => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(takeoffUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('takeoff');
  });

  it('should  get the url from router when you call buildTree method ', () => {
    const estimateShowNewFullScreenTakeoffGuard: EstimateTakeoffGuard = TestBed.inject(EstimateTakeoffGuard);
    const emits = [];

    (estimateShowNewFullScreenTakeoffGuard.buildTree('takeoff') as Observable<UrlTree>).subscribe((result) =>
      emits.push(result)
    );
    expect(emits.length).toEqual(1);
  });

  it('should navigate to takeoff when featureNewTakeoff is  false', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureNewTakeoff$ = of(false);

    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: false }]);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        estimateTakeoffGuard: { redirectTo: 'takeoff' },
      },
    };

    const estimate = <Estimate>{
      name: 'estimateName1',
      id: 'estimateId1',
      region: 'CA',
      industry: 'Electrical',
      version: 1,
    };
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimates$ = of(estimate);

    const estimateTakeoffGuard: EstimateTakeoffGuard = TestBed.inject(EstimateTakeoffGuard);
    const emits = [];
    const takeoffUrl = new UrlTree();
    const spyOnBuildTree = spyOn(estimateTakeoffGuard, 'buildTree').and.returnValue(of(takeoffUrl));
    (estimateTakeoffGuard.canActivate(next) as Observable<boolean>).subscribe((result) => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(takeoffUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('takeoff');
  });

  it('should navigate to takeoff when estimate has digital drawings', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureNewTakeoff$ = of(true);

    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: true }]);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        estimateTakeoffGuard: { redirectTo: 'takeoff' },
      },
    };

    const estimate = <Estimate>{
      name: 'estimateName1',
      id: 'estimateId1',
      region: 'CA',
      industry: 'Electrical',
      version: 1,
    };
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimates$ = of(estimate);

    const estimateTakeoffGuard: EstimateTakeoffGuard = TestBed.inject(EstimateTakeoffGuard);
    const emits = [];
    const takeoffUrl = new UrlTree();
    const spyOnBuildTree = spyOn(estimateTakeoffGuard, 'buildTree').and.returnValue(of(takeoffUrl));
    (estimateTakeoffGuard.canActivate(next) as Observable<boolean>).subscribe((result) => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(takeoffUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('takeoff');
  });

  using
    .cases('US', 'CA')
    .it('should navigate to takeoff when region is US/CA industry is Mechanical', (regionValue) => {
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureNewTakeoff$ = of(true);

      const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: false }]);
      const next: ActivatedRouteSnapshot = <any>{
        data: {
          estimateTakeoffGuard: { redirectTo: 'takeoff' },
        },
      };

      const estimate = <Estimate>{
        name: 'estimateName1',
        id: 'estimateId1',
        region: regionValue,
        industry: 'Mechanical',
        version: 2,
      };
      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimates$ = of(estimate);

      const estimateTakeoffGuard: EstimateTakeoffGuard = TestBed.inject(EstimateTakeoffGuard);
      const emits = [];
      const takeoffUrl = new UrlTree();
      const spyOnBuildTree = spyOn(estimateTakeoffGuard, 'buildTree').and.returnValue(of(takeoffUrl));
      (estimateTakeoffGuard.canActivate(next) as Observable<boolean>).subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual(takeoffUrl);
      expect(spyOnBuildTree).toHaveBeenCalledWith('takeoff');
    });

  it('should activate route when featureNewTakeoff is true, regions are Switzerland, UK and NA Electrical and estimate has  not digital drawings', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureNewTakeoff$ = of(true);

    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: false }]);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        estimateTakeoffGuard: { redirectTo: 'estimate-takeoff/search' },
      },
    };

    const estimate = <Estimate>{
      name: 'estimateName1',
      id: 'estimateId1',
      region: 'CA',
      industry: 'Electrical',
      version: 2,
    };
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimates$ = of(estimate);

    const estimateTakeoffGuard: EstimateTakeoffGuard = TestBed.inject(EstimateTakeoffGuard);
    const emits = [];
    (estimateTakeoffGuard.canActivate(next) as Observable<boolean>).subscribe((result) => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(true);
  });
});
