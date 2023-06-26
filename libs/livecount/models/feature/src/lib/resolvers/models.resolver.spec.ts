import { EMPTY, Observable, of } from 'rxjs';
import { ModelsResolver } from './models.resolver';
import { ModelsFacade, modelsLoaded } from '@hcworkspace/livecount/models/data-access';
import { TestBed, fakeAsync, flush } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { StateService } from '../application-services/state.service';
import { MockService } from 'ng-mocks';
import { hot } from 'jasmine-marbles';

describe('ModelsResolver', () => {
  let subject: ModelsResolver;
  let actions$: Observable<any> = <any>{};
  let stateService: StateService;

  beforeEach(() => {
    const modelsFacadeStub: ModelsFacade = <any>{
      loadEstimateModels() {},
      allModels$: of([
        {
          id: 'id1',
          name: '3DModel1',
          thumbnailPath:
            'https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png',
          status: 1,
          createdDate: '21/06/23',
          estimateId: 'estimateId',
        },
      ]),
      // modelsLoaded$: of(true),
      get modelsLoaded$() {
        return true;
      },
    };
    stateService = MockService(StateService, {
      selectedEstimateId$: of('estimateId'),
    });
    spyOnAllFunctions(stateService);
    TestBed.configureTestingModule({
      providers: [
        ModelsResolver,
        { provide: ModelsFacade, useFactory: () => modelsFacadeStub },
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
    const modelsLoadedMock = modelsLoaded({ payload: [] });
    actions$ = hot('(a)', { a: modelsLoadedMock });
    const modelsFacade = TestBed.inject(ModelsFacade);
    const loadAllModelsSpy = spyOn(modelsFacade, 'loadEstimateModels');
    spyOnProperty(modelsFacade, 'modelsLoaded$').and.returnValue(hot('a',{a:true}));
    flush();
    subject.resolve();
    expect(loadAllModelsSpy).toHaveBeenCalled();
  }));
});
