import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { Observable, of } from 'rxjs';

import { EstimateV1Guard } from './estimate-v1.guard';
import { Estimate, EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { using } from 'jasmine-test-cases';

describe('EstimateShowNewFullScreenTakeoffGuard', () => {
  let guard: EstimateV1Guard;
  beforeEach(() => {
    const routerStub: Router = <any>{
      parseUrl() {
        return of();
      },
    };

    const drawingFacadeStub: DrawingsFacade = <any>{
      allDrawings$: of([]),
    };
    const estimateFacadeStub: EstimatesFacade = <any>{};

    TestBed.configureTestingModule({
      providers: [
        EstimateV1Guard,
        { provide: Router, useFactory: () => routerStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
      ],
    });
    guard = TestBed.inject(EstimateV1Guard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should get the url from router when you call buildTree method', () => {
    const estimateV1Guard: EstimateV1Guard = TestBed.inject(EstimateV1Guard);
    const emits = [];

    (estimateV1Guard.buildTree('estimate-takeoff/search') as Observable<UrlTree>).subscribe((result) => emits.push(result));
    expect(emits.length).toEqual(1);
  });

  using.cases(null, undefined, [1], [3]).it('should activate route when estimate version is not set or not 2', (versionValue) => {
    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: false }, { isDigitalDrawing: true }]);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        estimateV1Guard: { routeEstimateTakeoff: 'estimate-takeoff/search', routeGraphicalTakeoff: 'graphical-takeoff' },
      },
    };

    const estimate = <Estimate>{
      name: 'estimateName1',
      id: 'estimateId1',
      region: 'CA',
      industry: 'Electrical',
      version: versionValue,
    };
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(estimate);

    const estimateV1Guard: EstimateV1Guard = TestBed.inject(EstimateV1Guard);
    const emits = [];
    (estimateV1Guard.canActivate(next) as Observable<boolean>).subscribe((result) =>
      emits.push(result)
    );

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(true);
  });

  it('should redirect to new graphical takeoff when estimate has digital drawings and estimate is version 2', () => {
    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: false }, { isDigitalDrawing: true }]);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        estimateV1Guard: { routeEstimateTakeoff: 'estimate-takeoff/search', routeGraphicalTakeoff: 'graphical-takeoff' },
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
    estimatesFacade.selectedEstimate$ = of(estimate);

    const estimateV1Guard: EstimateV1Guard = TestBed.inject(EstimateV1Guard);
    const emits = [];
    const takeoffUrl = new UrlTree();
    const spyOnBuildTree = spyOn(estimateV1Guard, 'buildTree').and.returnValue(of(takeoffUrl));
    (estimateV1Guard.canActivate(next) as Observable<boolean>).subscribe((result) => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(takeoffUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('graphical-takeoff');
  });

  it('should redirect to new estimate takeoff when estimate has NO digital drawings and estimate is version 2', () => {
    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: false }, { isDigitalDrawing: false }]);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        estimateV1Guard: { routeEstimateTakeoff: 'estimate-takeoff/search', routeGraphicalTakeoff: 'graphical-takeoff' },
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
    estimatesFacade.selectedEstimate$ = of(estimate);

    const estimateV1Guard: EstimateV1Guard = TestBed.inject(EstimateV1Guard);
    const emits = [];
    const takeoffUrl = new UrlTree();
    const spyOnBuildTree = spyOn(estimateV1Guard, 'buildTree').and.returnValue(of(takeoffUrl));
    (estimateV1Guard.canActivate(next) as Observable<boolean>).subscribe((result) => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(takeoffUrl);
    expect(spyOnBuildTree).toHaveBeenCalledWith('estimate-takeoff/search');
  });

});
