import { BehaviorSubject, EMPTY, Observable, of } from 'rxjs';
import { ModelsResolver } from './models.resolver';
import { ModelsFacade, modelsLoaded } from '@hcworkspace/livecount/models/data-access';
import { TestBed, fakeAsync, flush } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { StateService } from '../application-services/state.service';
import { MockService } from 'ng-mocks';
import { hot } from 'jasmine-marbles';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import * as ModelsActions from '@hcworkspace/livecount/models/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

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
      navigate: jasmine.createSpy('router.navigate'),
      getCurrentNavigation: jasmine.createSpy('router.getCurrentNavigation').and.returnValue({}),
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

  it('should load templates if not loaded', fakeAsync(() => {
    spyOn(modelsFacadeStub, 'getAllTemplates');
    modelsFacadeStub.templatesLoaded$ = of(false);

    const route: ActivatedRouteSnapshot = <any>{};
    subject.resolve(route, <any>{}).subscribe();

    flush();
    expect(modelsFacadeStub.getAllTemplates).toHaveBeenCalled();
  }));

  it('should not load templates if already loaded', fakeAsync(() => {
    spyOn(modelsFacadeStub, 'getAllTemplates');
    modelsFacadeStub.templatesLoaded$ = of(true);

    const route: ActivatedRouteSnapshot = <any>{};
    subject.resolve(route, <any>{}).subscribe();

    flush();
    expect(modelsFacadeStub.getAllTemplates).not.toHaveBeenCalled();
  }));
  
  it('should load models if not loaded', fakeAsync(() => {
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{ extras: { state: { waitForResolver: true } } });
    const modelsLoadedMock = modelsLoaded({ models: [] });
    actions$ = hot('(a)', { a: modelsLoadedMock });
    const modelsFacade = TestBed.inject(ModelsFacade);

    const selectedEstimate$ = new BehaviorSubject(<Estimate>{ id: 'estimateId' });
    stateService.selectedEstimate$ = selectedEstimate$;

    const route: ActivatedRouteSnapshot = <any>{};
    subject.resolve(route, <any>{}).subscribe((result) => {
      expect(modelsFacade.loadModels).toHaveBeenCalledWith('estimateId');
    });
  }));

  it('should load models if models length is 0', fakeAsync(() => {
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{ extras: { state: { waitForResolver: true } } });
    const modelsLoadedMock = modelsLoaded({ models: [] });
    actions$ = hot('(a)', { a: modelsLoadedMock });
    const modelsFacade = TestBed.inject(ModelsFacade);

    modelsFacade.modelsLoaded$ = of(true);
    spyOn(modelsFacade,'loadModels');

    const selectedEstimate$ = new BehaviorSubject(<Estimate>{ id: 'estimateId' });
    stateService.selectedEstimate$ = selectedEstimate$;

    const route: ActivatedRouteSnapshot = <any>{};
    subject.resolve(route, <any>{}).subscribe((result) => {
      expect(modelsFacade.loadModels).toHaveBeenCalledWith('estimateId');
    });
  }));

  it('should load models if estimateId does not match', fakeAsync(() => {
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{ extras: { state: { waitForResolver: true } } });
    const modelsLoadedMock = modelsLoaded({ models: [] });
    actions$ = hot('(a)', { a: modelsLoadedMock });
    const modelsFacade = TestBed.inject(ModelsFacade);

    modelsFacade.modelsLoaded$ = of(true);
    modelsFacade.models$ = of([<any>{ estimateId: 'otherEstimateId' }]);
    spyOn(modelsFacade,'loadModels');

    const selectedEstimate$ = new BehaviorSubject(<Estimate>{ id: 'estimateId' });
    stateService.selectedEstimate$ = selectedEstimate$;

    const route: ActivatedRouteSnapshot = <any>{};
    subject.resolve(route, <any>{}).subscribe((result) => {
      expect(modelsFacade.loadModels).toHaveBeenCalledWith('estimateId');
    });
  }));

  it('should NOT perform any redirects when there is an error loading models ', () => {
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{ extras: { state: { waitForResolver: true } } });
    const loadError = ModelsActions.modelsLoadError({ error: Error('error') });
    actions$ = hot('a', { a: loadError });

    const facadeStub = TestBed.inject(ModelsFacade);
    spyOn(facadeStub, 'loadModels');
    spyOnProperty(facadeStub, 'modelsLoadError$').and.returnValue(hot('a', { a: 'error' }));

    const route: ActivatedRouteSnapshot = <any>{};
    const expected$ = hot('#', null, loadError);
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
  });

  it('should NOT perform any redirects when the router state has specified not to wait for the resolver', () => {
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{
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
});

