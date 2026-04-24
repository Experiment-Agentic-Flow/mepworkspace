import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import * as ModelsActions from '@hcworkspace/livecount/models/data-access';
import { ModelsFacade, modelsLoaded } from '@hcworkspace/livecount/models/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { ModelsResolver } from './models.resolver';

describe('ModelsResolver', () => {
  let subject: ModelsResolver;
  let actions$: Observable<any> = <any>{};
  let router: Router;
  let modelsFacadeStub: ModelsFacade;
  let estimatesApiMock: EstimatesApi;

  beforeEach(() => {
    estimatesApiMock = {
      selectedEstimate: jest.fn(),
    } as unknown as EstimatesApi;
    modelsFacadeStub = <any>{
      loadModels() {},
      models$: of([]),
      modelsLoaded$: of(false),
      templatesLoaded$: of(false),
      getAllTemplates() {},
      get modelsLoadError$() {
        return 'true';
      },
    };

    router = MockService(Router, {
      navigate: jest.fn() as any,
      currentNavigation: signal(null),
    });

    TestBed.configureTestingModule({
      providers: [
        ModelsResolver,
        { provide: ModelsFacade, useFactory: () => modelsFacadeStub },
        { provide: Router, useValue: router },
        { provide: EstimatesApi, useValue: estimatesApiMock },
        provideMockActions(() => actions$),
      ],
    });
    subject = TestBed.inject(ModelsResolver);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('should load models using selected estimate when top-level route segment is "models"', () => {
    const modelsFacade = TestBed.inject(ModelsFacade);

    jest.spyOn(modelsFacade, 'loadModels').mockImplementation(() => {});
    (estimatesApiMock.selectedEstimate as unknown as jest.Mock).mockReturnValue({ id: 'estimateId' } as Estimate);

    const route: ActivatedRouteSnapshot = <any>{
      pathFromRoot: [{}, { url: [{ path: 'models' }] }],
      data: { includeFileDownloadURL: true, checkNewVersionAvailability: true },
    };

    subject.resolve(route, <any>{});
    expect(modelsFacade.loadModels).toHaveBeenCalledWith('estimateId', true, true);
  });

  it('should load models with isModelsPage=false when top-level route segment is "quantity-takeoff"', () => {
    const modelsFacade = TestBed.inject(ModelsFacade);

    jest.spyOn(modelsFacade, 'loadModels').mockImplementation(() => {});
    (estimatesApiMock.selectedEstimate as unknown as jest.Mock).mockReturnValue({ id: 'estimateId' } as Estimate);

    const route: ActivatedRouteSnapshot = <any>{
      pathFromRoot: [{}, { url: [{ path: 'quantity-takeoff' }] }],
      data: { includeFileDownloadURL: false, checkNewVersionAvailability: false },
    };

    subject.resolve(route, <any>{});
    expect(modelsFacade.loadModels).toHaveBeenCalledWith('estimateId', false, false);
  });

  it('should NOT perform any redirects when there is an error loading models ', () => {
    jest
      .spyOn(router, 'currentNavigation')
      .mockImplementation(signal({ extras: { state: { waitForResolver: true } } } as any));
    const loadError = ModelsActions.modelsLoadError({ error: Error('error') });
    actions$ = hot('a', { a: loadError });

    const facadeStub = TestBed.inject(ModelsFacade);
    jest.spyOn(facadeStub, 'loadModels').mockImplementation(() => {});
    jest.spyOn(facadeStub, 'modelsLoadError$', 'get').mockReturnValue(hot('a', { a: 'error' }));
    (estimatesApiMock.selectedEstimate as unknown as jest.Mock).mockReturnValue({ id: 'estimateId' } as Estimate);

    const route: ActivatedRouteSnapshot = <any>{
      data: { includeFileDownloadURL: false, checkNewVersionAvailability: false },
    };
    const expected$ = hot('#', null, loadError);
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
  });

  it('should NOT perform any redirects when the router state has specified not to wait for the resolver', () => {
    jest
      .spyOn(router, 'currentNavigation')
      .mockImplementation(signal({ extras: { state: { waitForResolver: false } } } as any));

    const modelsLoaded$ = new BehaviorSubject(true);
    modelsFacadeStub.modelsLoaded$ = modelsLoaded$;

    const models$ = new BehaviorSubject([]);
    modelsFacadeStub.models$ = models$;
    (estimatesApiMock.selectedEstimate as unknown as jest.Mock).mockReturnValue({ id: 'estimateId' } as Estimate);

    const route: ActivatedRouteSnapshot = <any>{
      data: { includeFileDownloadURL: false, checkNewVersionAvailability: false },
    };
    subject.resolve(route, <any>{});
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('resolves true when a modelsLoaded action is dispatched and checkNewVersionAvailability is false', () => {
    jest
      .spyOn(router, 'currentNavigation')
      .mockImplementation(signal({ extras: { state: { waitForResolver: true } } } as any));

    const modelsLoadedAction = modelsLoaded({ models: [] });
    actions$ = hot('a', { a: modelsLoadedAction });

    const facade = TestBed.inject(ModelsFacade);
    jest.spyOn(facade, 'loadModels').mockImplementation(() => {});
    (estimatesApiMock.selectedEstimate as unknown as jest.Mock).mockReturnValue({ id: 'estimateId' } as Estimate);

    // modelsLoaded$ will emit `true` shortly after the action
    (facade as any).modelsLoaded$ = hot('-a', { a: true });

    const route: ActivatedRouteSnapshot = <any>{
      data: { includeFileDownloadURL: false, checkNewVersionAvailability: false },
    };
    const expected$ = hot('-(a|)', { a: true });

    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
  });

  it('resolves true when a checkVersionAvailability action is dispatched and checkNewVersionAvailability is true', () => {
    jest
      .spyOn(router, 'currentNavigation')
      .mockImplementation(signal({ extras: { state: { waitForResolver: true } } } as any));

    const checkVersionAvailabilityAction = ModelsActions.checkVersionAvailability({ fileVersions: [] });
    actions$ = hot('a', { a: checkVersionAvailabilityAction });

    const facade = TestBed.inject(ModelsFacade);
    jest.spyOn(facade, 'loadModels').mockImplementation(() => {});
    (estimatesApiMock.selectedEstimate as unknown as jest.Mock).mockReturnValue({ id: 'estimateId' } as Estimate);

    (facade as any).modelsLoaded$ = hot('-a', { a: true });

    const route: ActivatedRouteSnapshot = <any>{
      data: { includeFileDownloadURL: true, checkNewVersionAvailability: true },
    };
    const expected$ = hot('-(a|)', { a: true });

    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
  });
});
