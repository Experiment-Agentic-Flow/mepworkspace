import { BehaviorSubject, EMPTY, Observable, of } from 'rxjs';
import { ModelsResolver } from './models.resolver';
import { ModelsFacade, modelsLoaded } from '@hcworkspace/livecount/models/data-access';
import { TestBed, fakeAsync } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { StateService } from '../application-services/state.service';
import { MockService } from 'ng-mocks';
import { hot } from 'jasmine-marbles';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import * as ModelsActions from '@hcworkspace/livecount/models/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('ModelsResolver', () => {
  let subject: ModelsResolver;
  let actions$: Observable<any> = <any>{};
  let stateService: StateService;
  let router: Router;
  let modelsFacadeStub: ModelsFacade;

  beforeEach(() => {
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
      getCurrentNavigation: jest.fn(() => ({})) as any,
    });

    stateService = MockService(StateService, {
      selectedEstimate$: EMPTY,
      selectedProject$: of(<any>{ id: 'projectId' }),
      customerId$: of('customerId'),
    });

    spyOnAllFunctions(stateService);

    TestBed.configureTestingModule({
      providers: [
        ModelsResolver,
        { provide: ModelsFacade, useFactory: () => modelsFacadeStub },
        { provide: Router, useValue: router },
        { provide: StateService, useValue: stateService },
        provideMockActions(() => actions$),
      ],
    });
    subject = TestBed.inject(ModelsResolver);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('should load models when all three observables emit', () => {
    const modelsFacade = TestBed.inject(ModelsFacade);

    const modelsLoaded$ = new BehaviorSubject<boolean>(false);
    const models$ = new BehaviorSubject<any[]>([]);
    const selectedEstimate$ = new BehaviorSubject<Estimate>({ id: 'estimateId' } as Estimate);

    modelsFacade.modelsLoaded$ = modelsLoaded$.asObservable();
    modelsFacade.models$ = models$.asObservable();
    stateService.selectedEstimate$ = selectedEstimate$.asObservable();

    jest.spyOn(modelsFacade, 'loadModels').mockImplementation(() => {});

    // Trigger the emissions - since these are BehaviorSubjects they've already emitted initial values,
    // but toggling one ensures combineLatest emits after all are set.
    modelsLoaded$.next(true);
    models$.next([{ id: 'm1' }]);
    selectedEstimate$.next({ id: 'estimateId' } as Estimate);

    const route: ActivatedRouteSnapshot = <any>{};
    subject.resolve(route, <any>{});

    expect(modelsFacade.loadModels).toHaveBeenCalledWith('estimateId');
  });

  it('should NOT perform any redirects when there is an error loading models ', () => {
    (router.getCurrentNavigation as jest.Mock).mockReturnValue(<any>{ extras: { state: { waitForResolver: true } } });
    const loadError = ModelsActions.modelsLoadError({ error: Error('error') });
    actions$ = hot('a', { a: loadError });

    const facadeStub = TestBed.inject(ModelsFacade);
    jest.spyOn(facadeStub, 'loadModels').mockImplementation(() => {});
    jest.spyOn(facadeStub, 'modelsLoadError$', 'get').mockReturnValue(hot('a', { a: 'error' }));

    const route: ActivatedRouteSnapshot = <any>{};
    const expected$ = hot('#', null, loadError);
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
  });

  it('should NOT perform any redirects when the router state has specified not to wait for the resolver', () => {
    (router.getCurrentNavigation as jest.Mock).mockReturnValue(<any>{
      extras: { state: { waitForResolver: false } },
    });

    const modelsLoaded$ = new BehaviorSubject(true);
    modelsFacadeStub.modelsLoaded$ = modelsLoaded$;

    const models$ = new BehaviorSubject([]);
    modelsFacadeStub.models$ = models$;

    const route: ActivatedRouteSnapshot = <any>{};
    subject.resolve(route, <any>{});
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('resolves true when a modelsLoaded action is dispatched and modelsLoaded$ becomes true', () => {
  (router.getCurrentNavigation as jest.Mock).mockReturnValue(<any>{ extras: { state: { waitForResolver: true } } });

  const modelsLoadedAction = modelsLoaded({ models: [] });
  actions$ = hot('a', { a: modelsLoadedAction });

  const facade = TestBed.inject(ModelsFacade);
  jest.spyOn(facade, 'loadModels').mockImplementation(() => {});

  // modelsLoaded$ will emit `true` shortly after the action
  (facade as any).modelsLoaded$ = hot('-a', { a: true });

  const route: ActivatedRouteSnapshot = <any>{};
  const expected$ = hot('-(a|)', { a: true });

  expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
});
});

