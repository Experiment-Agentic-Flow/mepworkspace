import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { cold, hot } from 'jasmine-marbles';
import { NxModule } from '@nrwl/angular';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

import { LuckinsEffects } from './luckins.effects';
import * as LuckinsActions from './luckins.actions';
import { StateService } from '../application-services/state.service';
import { LuckinsFacade } from './luckins.facade';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';

describe('LuckinsEffects', () => {
  let actions$: Observable<any>;

  const luckinsServiceStub: LuckinsSearchService = <any>{
    checkForPriceUpdate() {},
    applyPriceUpdate() {},
    setError: () => {}
  };

  const luckinsFacadeStub: LuckinsFacade = <any>{
    priceUpdatesResults$: of()
  };

  const stateServiceStub: StateService = <any>{
    get selectedEstimateId$() {
      return of('estimate-Id');
    },
    get summaryLuckinsPricedItems$() {
      return;
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        LuckinsEffects,
        { provide: LuckinsSearchService, useFactory: () => luckinsServiceStub },
        { provide: LuckinsFacade, useFactory: () => luckinsFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideMockActions(() => actions$)
      ]
    });
  });

  describe('checkForPriceUpdates$', () => {
    it('should return a priceUpdatesLoaded action with payload when summaryLuckinsPricedItems has values', () => {
      actions$ = hot('a', { a: LuckinsActions.checkForPriceUpdates() });

      const stateService: StateService = TestBed.get(StateService);
      spyOnProperty(stateService, 'summaryLuckinsPricedItems$').and.returnValue(of([<any>{}]));

      const luckinsService = TestBed.get(LuckinsSearchService);
      spyOn(luckinsService, 'checkForPriceUpdate').and.returnValue(of([<any>{ price: 12 }]));

      const luckinsEffects = TestBed.get(LuckinsEffects);
      expect(luckinsEffects.checkForPriceUpdates$).toBeObservable(
        hot('a', { a: LuckinsActions.priceUpdatesLoaded({ payload: [<any>{ price: 12 }] }) })
      );
    });

    it('should emit a luckinsLoadError when an error occurs', () => {
      actions$ = hot('a', { a: LuckinsActions.checkForPriceUpdates() });

      const stateService: StateService = TestBed.get(StateService);
      spyOnProperty(stateService, 'summaryLuckinsPricedItems$').and.returnValue(of([<any>{}]));

      const luckinsService = TestBed.get(LuckinsSearchService);
      spyOn(luckinsService, 'checkForPriceUpdate').and.returnValue(cold('#', {}, 'error!'));

      const luckinsEffects = TestBed.get(LuckinsEffects);

      expect(luckinsEffects.checkForPriceUpdates$).toBeObservable(
        hot('a', { a: LuckinsActions.luckinsLoadError({ payload: 'error!' }) })
      );
    });

    it('should return an EMPTY observable and not call checkForPriceUpdate when summaryLuckinsPricedItems is null', () => {
      actions$ = of(LuckinsActions.checkForPriceUpdates());

      const stateService: StateService = TestBed.get(StateService);
      spyOnProperty(stateService, 'summaryLuckinsPricedItems$').and.returnValue(of(null));

      const luckinsService = TestBed.get(LuckinsSearchService);
      const luckinsServiceSpy = spyOn(luckinsService, 'checkForPriceUpdate');

      const luckinsEffects = TestBed.get(LuckinsEffects);

      let result = [];
      luckinsEffects.checkForPriceUpdates$.subscribe(res => {
        result.push(res);
      });

      expect(result.length).toEqual(0);
      expect(luckinsServiceSpy).not.toHaveBeenCalled();
    });

    it('should return an EMPTY observable and not call checkForPriceUpdate when summaryLuckinsPricedItems is empty', () => {
      actions$ = of(LuckinsActions.checkForPriceUpdates());

      const stateService: StateService = TestBed.get(StateService);
      spyOnProperty(stateService, 'summaryLuckinsPricedItems$').and.returnValue(of([]));

      const luckinsService = TestBed.get(LuckinsSearchService);
      const luckinsServiceSpy = spyOn(luckinsService, 'checkForPriceUpdate');

      const luckinsEffects = TestBed.get(LuckinsEffects);

      let result = [];
      luckinsEffects.checkForPriceUpdates$.subscribe(res => {
        result.push(res);
      });

      expect(result.length).toEqual(0);
      expect(luckinsServiceSpy).not.toHaveBeenCalled();
    });

    it('should return an EMPTY observable and not call checkForPriceUpdate on cancelCheckForPriceUpdates', () => {
      actions$ = of(LuckinsActions.cancelCheckForPriceUpdates());

      const stateService: StateService = TestBed.get(StateService);
      spyOnProperty(stateService, 'summaryLuckinsPricedItems$').and.returnValue(of([<any>{}]));

      const luckinsService = TestBed.get(LuckinsSearchService);
      const luckinsServiceSpy = spyOn(luckinsService, 'checkForPriceUpdate');

      const luckinsEffects = TestBed.get(LuckinsEffects);

      let result = [];
      luckinsEffects.checkForPriceUpdates$.subscribe(res => {
        result.push(res);
      });

      expect(result.length).toEqual(0);
      expect(luckinsServiceSpy).not.toHaveBeenCalled();
    });
  });

  describe('applyPriceUpdate$', () => {
    it('should return applyPriceUpdateSuccess action', () => {
      actions$ = hot('a', { a: LuckinsActions.applyPriceUpdate() });

      const luckinsServiceStub = TestBed.get(LuckinsSearchService);
      spyOn(luckinsServiceStub, 'applyPriceUpdate').and.returnValue(of([<any>{}]));

      const luckinsFacadeStub = TestBed.get(LuckinsFacade);
      luckinsFacadeStub.priceUpdatesResults$ = of([<any>{}]);

      const luckinsEffects = TestBed.get(LuckinsEffects);

      expect(luckinsEffects.applyPriceUpdate$).toBeObservable(
        hot('a', { a: LuckinsActions.applyPriceUpdateSuccess() })
      );
    });

    it('should emit applyPriceUpdateFailed and luckinsLoadError when an error occurs', () => {
      actions$ = hot('a', { a: LuckinsActions.applyPriceUpdate() });

      const luckinsServiceStub = TestBed.get(LuckinsSearchService);
      spyOn(luckinsServiceStub, 'applyPriceUpdate').and.returnValue(cold('#', {}, 'error!'));

      const luckinsFacadeStub = TestBed.get(LuckinsFacade);
      luckinsFacadeStub.priceUpdatesResults$ = of([<any>{}]);

      const luckinsEffects = TestBed.get(LuckinsEffects);

      expect(luckinsEffects.applyPriceUpdate$).toBeObservable(
        hot('(ab)', {
          a: LuckinsActions.applyPriceUpdateFailed(),
          b: LuckinsActions.luckinsLoadError({ payload: 'error!' })
        })
      );
    });
  });

  describe('loadError$', () => {
    it('should call setError on luckinsLoadError action', () => {
      const payloadError = 'error message';
      actions$ = of(LuckinsActions.luckinsLoadError({ payload: payloadError }));

      const luckinsServiceStub = TestBed.get(LuckinsSearchService);
      const spyOnSetError = spyOn(luckinsServiceStub, 'setError');

      const luckinsEffects = TestBed.get(LuckinsEffects);

      luckinsEffects.loadError$.subscribe();

      expect(spyOnSetError).toHaveBeenCalledWith(payloadError);
    });
  });
});
