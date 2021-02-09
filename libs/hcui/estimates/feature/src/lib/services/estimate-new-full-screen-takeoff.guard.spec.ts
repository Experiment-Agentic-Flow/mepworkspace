import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { Observable, of } from 'rxjs';

import { EstimateNewFullScreenTakeoffGuard } from './estimate-new-full-screen-takeoff.guard';
import { Estimate, EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { using } from 'jasmine-test-cases';

describe('EstimateShowNewFullScreenTakeoffGuard', () => {
  let guard: EstimateNewFullScreenTakeoffGuard;
  beforeEach(() => {
    const routerStub: Router = <any>{
      parseUrl() {
        return of();
      },
    };

    const drawingFacadeStub: DrawingsFacade = <any>{
      allDrawings$: of([]),
    };
    const licenseFacade = {};
    const estimateFacadeStub: EstimatesFacade = <any>{};

    TestBed.configureTestingModule({
      providers: [
        EstimateNewFullScreenTakeoffGuard,
        { provide: Router, useFactory: () => routerStub },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
      ],
    });
    guard = TestBed.inject(EstimateNewFullScreenTakeoffGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
  it('should activate route when estimate version is  not 2', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureNewTakeoff$ = of(true);

    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: false }]);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        estimateNewFullScreenTakeoffGuard: { redirectTo: 'estimate-takeoff/search' },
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

    const estimateShowNewFullScreenTakeoffGuard: EstimateNewFullScreenTakeoffGuard = TestBed.inject(
      EstimateNewFullScreenTakeoffGuard
    );
    const emits = [];
    (estimateShowNewFullScreenTakeoffGuard.canActivate(next) as Observable<boolean>).subscribe((result) =>
      emits.push(result)
    );

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(true);
  });

  it('should activate route when featureNewTakeoff is  false', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureNewTakeoff$ = of(false);

    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: false }]);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        estimateNewFullScreenTakeoffGuard: { redirectTo: 'estimate-takeoff/search' },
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

    const estimateShowNewFullScreenTakeoffGuard: EstimateNewFullScreenTakeoffGuard = TestBed.inject(
      EstimateNewFullScreenTakeoffGuard
    );
    const emits = [];
    (estimateShowNewFullScreenTakeoffGuard.canActivate(next) as Observable<boolean>).subscribe((result) =>
      emits.push(result)
    );

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(true);
  });
  it('should activate route when estimate has digital drawings', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureNewTakeoff$ = of(true);

    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: true }]);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        estimateNewFullScreenTakeoffGuard: { redirectTo: 'estimate-takeoff/search' },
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

    const estimateShowNewFullScreenTakeoffGuard: EstimateNewFullScreenTakeoffGuard = TestBed.inject(
      EstimateNewFullScreenTakeoffGuard
    );
    const emits = [];
    (estimateShowNewFullScreenTakeoffGuard.canActivate(next) as Observable<boolean>).subscribe((result) =>
      emits.push(result)
    );

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(true);
  });

  using.cases('US', 'CA').it('should activate route when region is US/CA industry is Mechanical', (regionValue) => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureNewTakeoff$ = of(true);

    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: false }]);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        estimateNewFullScreenTakeoffGuard: { redirectTo: 'estimate-takeoff/search' },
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

    const estimateShowNewFullScreenTakeoffGuard: EstimateNewFullScreenTakeoffGuard = TestBed.inject(
      EstimateNewFullScreenTakeoffGuard
    );
    const emits = [];
    (estimateShowNewFullScreenTakeoffGuard.canActivate(next) as Observable<boolean>).subscribe((result) =>
      emits.push(result)
    );

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(true);
  });

  it('should navigate to new full screen takeoff route when featureNewTakeoff is true, regions are Switzerland, UK and NA Electrical and estimate has  not digital drawings', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureNewTakeoff$ = of(true);

    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: false }]);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        estimateNewFullScreenTakeoffGuard: { redirectTo: 'estimate-takeoff/search' },
      },
    };

    const estimate = <Estimate>{
      name: 'estimateName1',
      id: 'estimateId1',
      region: 'UK',
      industry: 'Electrical',
      version: 2,
    };
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimates$ = of(estimate);

    const estimateShowNewFullScreenTakeoffGuard: EstimateNewFullScreenTakeoffGuard = TestBed.inject(
      EstimateNewFullScreenTakeoffGuard
    );
    const emits = [];
    const newFullScreenUrl = new UrlTree();
    const spyOnBuildTree = spyOn(estimateShowNewFullScreenTakeoffGuard, 'buildTree').and.returnValue(
      of(newFullScreenUrl)
    );

    (estimateShowNewFullScreenTakeoffGuard.canActivate(next) as Observable<boolean>).subscribe((result) =>
      emits.push(result)
    );

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(newFullScreenUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('estimate-takeoff/search');
  });

  it('should  get the url from router when you call buildTree method ', () => {
    const estimateShowNewFullScreenTakeoffGuard: EstimateNewFullScreenTakeoffGuard = TestBed.inject(
      EstimateNewFullScreenTakeoffGuard
    );
    const emits = [];

    (estimateShowNewFullScreenTakeoffGuard.buildTree('estimate-takeoff/search') as Observable<
      UrlTree
    >).subscribe((result) => emits.push(result));
    expect(emits.length).toEqual(1);
  });
});
