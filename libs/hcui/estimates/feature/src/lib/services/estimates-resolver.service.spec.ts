import { TestBed } from '@angular/core/testing';
import {StylesFacade} from '@hcworkspace/shared/styles/data-access';
import { Observable } from 'rxjs';
import { hot } from 'jasmine-marbles';
import { Store } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { EstimateActions, EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

import { EstimatesResolverService } from './estimates-resolver.service';

describe('Estimates Resolver Service', () => {
  let subject: EstimatesResolverService;
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const estimatesFacade: EstimatesFacade = <any>{
      loadAll() {},
      get loaded$() {
        return;
      },
    };
    const storeStub = {
      dispatch() {},
    };

    const stylesFacadeStub = {
      setSelectedStyle() {}
    };

    TestBed.configureTestingModule({
      providers: [
        EstimatesResolverService,
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(EstimatesResolverService);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('should load the list of estimates', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    const estimatesFacadeSpy = spyOn(estimatesFacade, 'loadAll').and.callFake(() => {});

    const estimatesLoaded = EstimateActions.loadEstimatesSuccess({ estimates: [] });
    actions$ = hot('a', { a: estimatesLoaded });

    spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(hot('-bc', { b: false, c: true }));

    const expected$ = hot('--(d|))', { d: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(estimatesFacadeSpy).toHaveBeenCalled();
  });

  it('should reset the selected style to default', () => {
    const stylesFacade = TestBed.inject(StylesFacade);
    const stylesFacadeSpy = spyOn(stylesFacade, 'setSelectedStyle');
    subject.resolve(<any>{}, <any>{});
    expect(stylesFacadeSpy).toHaveBeenCalledWith('default');
  });

  it('should emit an error if there is an error loading estimates', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    const estimatesFacadeSpy = spyOn(estimatesFacade, 'loadAll').and.callFake(() => {});

    const estimatesLoadError = EstimateActions.loadEstimatesFailure({ error: Error('error') });
    actions$ = hot('a', { a: estimatesLoadError });

    spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(hot('-bc', { b: false, c: true }));

    const expected$ = hot('#', null, estimatesLoadError);

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(estimatesFacadeSpy).toHaveBeenCalled();
  });
});
