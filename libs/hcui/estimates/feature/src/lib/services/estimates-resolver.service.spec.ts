
import { TestBed } from '@angular/core/testing';
import { EstimatesResolverService } from './estimates-resolver.service';
import { EstimatesFacade, EstimatesLoaded, EstimatesLoadError } from '@hcworkspace/hcui/estimates/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot, getTestScheduler, cold } from 'jasmine-marbles';
import { Observable, of, throwError, empty } from 'rxjs';
import { Store } from '@ngrx/store';
import { StateService } from '../application-services/state.service';

describe('Estimates Resolver Service', () => {

  let subject: EstimatesResolverService;
  let actions$: Observable<any> = <any>{ };

  beforeEach(() => {

    const estimatesFacade: EstimatesFacade = <any>{ loadAll() { }, get loaded$() { return; }  };
    const storeStub = {
      dispatch() {}
    }

    const stateServiceStub: StateService = <any>{
      featureFlagData$: of([]),
    };

    TestBed.configureTestingModule({

      providers: [
        EstimatesResolverService,
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: Store, useFactory: () => storeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.inject(EstimatesResolverService);
  });

  it('should be created', () => {

    expect(subject).toBeTruthy();
  });

  it('should load the list of estimates',()=>{

    const estimatesFacade = TestBed.inject(EstimatesFacade);
    const estimatesFacadeSpy = spyOn(estimatesFacade, 'loadAll').and.callFake(() => { });

    const estimatesLoaded = new EstimatesLoaded([]);
    actions$ = hot('a', { a: estimatesLoaded });

    spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(hot('-bc', { b: false, c: true }));

    const expected$ = hot('--(d|))', { d: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(estimatesFacadeSpy).toHaveBeenCalled();

  });

  it('should emit an error if there is an error loading estimates', () => {

    const estimatesFacade = TestBed.inject(EstimatesFacade);
    const estimatesFacadeSpy = spyOn(estimatesFacade, 'loadAll').and.callFake(() => { });

    const estimatesLoadError = new EstimatesLoadError(Error('error'));
    actions$ = hot('a', { a: estimatesLoadError });

    spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(hot('-bc', { b: false, c: true }));

    const expected$ = hot('#',null,estimatesLoadError);

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(estimatesFacadeSpy).toHaveBeenCalled();

  });

});
