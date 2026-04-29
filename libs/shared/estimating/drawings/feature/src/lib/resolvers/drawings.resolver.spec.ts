import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { DrawingsFacade, drawingsLoaded, drawingsLoadError } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Observable, of } from 'rxjs';
import { drawingsResolver } from './drawings.resolver';
describe('drawingsResolver', () => {
  let actions$: Observable<any> = <any>{};
  let estimatesApi: EstimatesApi;
  let router: Router;
  let autocountApi: AutocountApi;

  beforeEach(() => {
    autocountApi = MockService(AutocountApi, {
      loadDoneAIDetectionsForEstimate: jest.fn().mockName('loadDoneAIDetectionsForEstimate'),
      activeContext$: EMPTY,
      runAIForSelectedDrawings: jest.fn().mockName('runAIForSelectedDrawings'),
    });

    const drawingsFacade: DrawingsFacade = <any>{
      loadAll() {},
      getDrawingsWithAnnotations() {},
      get allActiveDrawings$() {
        return EMPTY;
      },
      get loaded$() {
        return EMPTY;
      },
    };
    router = MockService(Router, {
      navigate: jest.fn().mockName('router.navigate'),
      currentNavigation: signal(null),
    });
    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: AutocountApi, useValue: autocountApi },
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
        { provide: Router, useValue: router },
        { provide: EstimatesApi, useValue: estimatesApi },
        provideMockActions(() => actions$),
      ],
    });
  });
  it('should redirect to graphical take-off when physical drawings exist', async () => {
    jest
      .spyOn(router, 'currentNavigation')
      .mockImplementation(signal({ extras: { state: { waitForResolver: true } } } as any));
    const drawing1 = { name: 'drawing1', isDigitalDrawing: true } as Drawing;
    actions$ = of(drawingsLoaded({ drawings: [drawing1] }));
    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(drawingsResolver(undefined, undefined) as Observable<boolean>)
    );
    expect(result).toBe(true);
    expect(router.navigate).toHaveBeenCalledWith(['estimate-takeoff']);
  });

  it('should redirect to fullscreen takeoff when no physical drawings exist', async () => {
    jest
      .spyOn(router, 'currentNavigation')
      .mockImplementation(signal({ extras: { state: { waitForResolver: true } } } as any));
    const drawing1 = { name: 'drawing1', isDigitalDrawing: false } as Drawing;
    actions$ = of(drawingsLoaded({ drawings: [drawing1] }));
    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(drawingsResolver(undefined, undefined) as Observable<boolean>)
    );
    expect(result).toBe(true);
    expect(router.navigate).toHaveBeenCalledWith(['graphical-takeoff']);
  });

  it('should NOT perform any redirects when the router state is blank', () => {
    const drawing1 = { name: 'drawing1', isDigitalDrawing: true } as Drawing;
    actions$ = of(drawingsLoaded({ drawings: [drawing1] }));

    TestBed.runInInjectionContext(() => drawingsResolver(undefined, undefined) as Observable<boolean>);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should NOT perform any redirects when the router state has specified not to wait for the resolver', () => {
    jest
      .spyOn(router, 'currentNavigation')
      .mockImplementation(signal({ extras: { state: { waitForResolver: false } } } as any));
    actions$ = of(drawingsLoaded({ drawings: [<any>'drawing'] }));
    TestBed.runInInjectionContext(() => drawingsResolver(undefined, undefined) as Observable<boolean>);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should NOT perform any redirects when there is an error loading drawings ', async () => {
    actions$ = of(drawingsLoadError({ error: Error('error') }));
    jest
      .spyOn(router, 'currentNavigation')
      .mockImplementation(signal({ extras: { state: { waitForResolver: true } } } as any));
    await expect(
      TestBed.runInInjectionContext(() => firstValueFrom(drawingsResolver(undefined, undefined) as Observable<boolean>))
    ).rejects.toEqual({ error: Error('error'), type: '[Drawings] Drawings Load Error' });
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should load done AI detections for the selected estimate', () => {
    const estimateId = '123';

    estimatesApi.selectedEstimateId$ = of(estimateId);

    TestBed.runInInjectionContext(() => drawingsResolver(undefined, undefined) as Observable<boolean>);

    expect(autocountApi.loadDoneAIDetectionsForEstimate).toHaveBeenCalledExactlyOnceWith(estimateId);
  });
});
