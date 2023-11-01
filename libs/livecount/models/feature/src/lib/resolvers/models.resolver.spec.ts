import { EMPTY, Observable, of } from 'rxjs';
import { ModelsResolver } from './models.resolver';
import { ModelsFacade, modelsLoaded } from '@hcworkspace/livecount/models/data-access';
import { TestBed, fakeAsync, flush } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { StateService } from '../application-services/state.service';
import { MockService } from 'ng-mocks';
import { hot } from 'jasmine-marbles';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import * as ModelsActions from '@hcworkspace/livecount/models/data-access';
describe('ModelsResolver', () => {
  let subject: ModelsResolver;
  let actions$: Observable<any> = <any>{};
  let stateService: StateService;
  let router: Router;

  beforeEach(() => {
    const modelsFacadeStub: ModelsFacade = <any>{
      loadModels() {},
      get models$() {
        return of([
          {
            id: 'id1',
            name: '3DModel1',
            thumbnailPath: 'model.png',
            status: 1,
            createdDate: '21/06/23',
            estimateId: 'estimateId',
          },
        ]);
      },
      get modelsLoaded$() {
        return true;
      },
      get modelsLoadError$() {
        return 'true';
      },
    };
    router = MockService(Router, {
      navigate: jasmine.createSpy('router.navigate'),
      getCurrentNavigation: jasmine.createSpy('router.getCurrentNavigation').and.returnValue({}),
    });
    stateService = MockService(StateService, {
      selectedEstimate$: of(<any>{ id: 'estimateId' }),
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
  it('should load all models', fakeAsync(() => {
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{ extras: { state: { waitForResolver: true } } });
    const modelsLoadedMock = modelsLoaded({ models: [] });
    actions$ = hot('(a)', { a: modelsLoadedMock });
    const modelsFacade = TestBed.inject(ModelsFacade);
    const loadAllModelsSpy = spyOn(modelsFacade, 'loadModels');
    spyOnProperty(modelsFacade, 'modelsLoaded$').and.returnValue(hot('a', { a: true }));
    flush();
    const route: ActivatedRouteSnapshot = <any>{};
    subject.resolve(route, <any>{});
    expect(loadAllModelsSpy).toHaveBeenCalled();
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
    const drawingsFacade = TestBed.inject(ModelsFacade);
    spyOnProperty(drawingsFacade, 'modelsLoaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'models$').and.returnValue(hot('a', { a: [] }));

    const route: ActivatedRouteSnapshot = <any>{};
    subject.resolve(route, <any>{});
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
