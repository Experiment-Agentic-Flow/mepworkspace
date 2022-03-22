import { fakeAsync, TestBed } from '@angular/core/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimates/data-access';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { hot } from 'jasmine-marbles';
import { Observable, of } from 'rxjs';
import { EstimatesResolverService } from './estimates-resolver.service';
import { Router } from '@angular/router';
import { Estimate, EstimateWithCustomerId } from '@hcworkspace/shared/estimates/model';

describe('Estimates Resolver Service', () => {
  let subject: EstimatesResolverService;
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const estimatesFacade: HcuiEstimatesFacade = <any>{
      loadAll() {},
      get loaded$() {
        return;
      },
      get nextSelectedEstimate$() {
        return;
      },
      selectEstimate() {},
      selectNextEstimate() {},
    };
    const storeStub = {
      dispatch() {},
    };

    const stylesFacadeStub = {
      resetActiveStyle() {},
    };

    const router: Router = <any>{
      navigate() {},
    };

    TestBed.configureTestingModule({
      providers: [
        EstimatesResolverService,
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        { provide: Store, useFactory: () => storeStub },
        { provide: Router, useFactory: () => router },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(EstimatesResolverService);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('should load the list of estimates', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const estimatesFacadeSpy = spyOn(estimatesFacade, 'loadAll').and.callFake(() => {});

    const estimatesLoaded = EstimateActions.loadEstimatesSuccess({ estimates: [] });
    actions$ = hot('a', { a: estimatesLoaded });

    spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(hot('-bc', { b: false, c: true }));
    spyOnProperty(estimatesFacade, 'nextSelectedEstimate$').and.returnValue(of(null));

    const expected$ = hot('--(d|))', { d: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(estimatesFacadeSpy).toHaveBeenCalled();
  });

  describe('when next selected estimate was set', () => {
    it('should set selected estimate with the value of next estimate, clear next selected estimate and navigate to drawing', () => {
      const estimate = {
        id: 'test-jobId ',
        customerId: 'test-customerId',
      } as EstimateWithCustomerId;

      const router = TestBed.inject(Router);
      const navigateSpy = spyOn(router, 'navigate');

      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOn(estimatesFacade, 'loadAll');

      const estimatesLoaded = EstimateActions.loadEstimatesSuccess({ estimates: [] });
      actions$ = hot('a', { a: estimatesLoaded });

      spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(hot('a', { a: true }));
      spyOnProperty(estimatesFacade, 'nextSelectedEstimate$').and.returnValue(hot('a', { a: estimate }));

      const spySelectEstimate = spyOn(estimatesFacade, 'selectEstimate');
      const spySelectNextEstimate = spyOn(estimatesFacade, 'selectNextEstimate');

      const expected$ = hot('(a|)', { a: true });
      expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
      
      expect(spySelectEstimate).toHaveBeenCalledWith(estimate.id);
      expect(spySelectNextEstimate).toHaveBeenCalledWith(null);
      expect(navigateSpy).toHaveBeenCalledWith(['drawings']);
    });
  });

  it('should reset the selected style to default', () => {
    const stylesFacade = TestBed.inject(StylesFacade);
    const stylesFacadeSpy = spyOn(stylesFacade, 'resetActiveStyle');
    subject.resolve(<any>{}, <any>{});
    expect(stylesFacadeSpy).toHaveBeenCalled();
  });

  it('should emit an error if there is an error loading estimates', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const estimatesFacadeSpy = spyOn(estimatesFacade, 'loadAll').and.callFake(() => {});

    const estimatesLoadError = EstimateActions.loadEstimatesFailure({ error: Error('error') });
    actions$ = hot('a', { a: estimatesLoadError });

    spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(hot('-bc', { b: false, c: true }));

    const expected$ = hot('#', null, estimatesLoadError);

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(estimatesFacadeSpy).toHaveBeenCalled();
  });
});
