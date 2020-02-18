import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { cold, hot } from 'jasmine-marbles';
import { NxModule } from '@nrwl/angular';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

import { LuckinsEffects } from './luckins.effects';
import { LuckinsSearchService } from '../search-service/luckins-search.service';
import * as LuckinsActions from './luckins.actions';
import { StateService } from '../application-services/state.service';
import { LuckinsFacade } from './luckins.facade';

describe('LuckinsEffects', () => {
  let actions$: Observable<any>;
  let luckinsEffects: LuckinsEffects;

  const luckinsServiceStub: LuckinsSearchService = <any>{
    checkForPriceUpdate() {
      return of();
    },
    applyPriceUpdate() {
      return of();
    },
    setError: () => {}
  };

  const luckinsFacadeStub: LuckinsFacade = <any>{
    priceUpdatesResults$: of([<any>{}])
  };

  const stateServiceStub: StateService = <any>{
    selectedEstimateId$: of('estimate-Id'),
    summaryLuckinsPricedItems$: of([<any>{}])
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

    luckinsEffects = TestBed.get(LuckinsEffects);
  });

  describe('checkForPriceUpdates$', () => {
    it('should return a priceUpdatesLoaded action with payload', () => {
      actions$ = hot('a', { a: LuckinsActions.checkForPriceUpdates() });

      const luckinsService = TestBed.get(LuckinsSearchService);
      spyOn(luckinsService, 'checkForPriceUpdate').and.returnValue(of([<any>{ price: 12 }]));

      expect(luckinsEffects.checkForPriceUpdates$).toBeObservable(
        hot('a', { a: LuckinsActions.priceUpdatesLoaded({ payload: [<any>{ price: 12 }] }) })
      );
    });

    it('should emit a luckinsLoadError when an error occurs', () => {
      actions$ = hot('a', { a: LuckinsActions.checkForPriceUpdates() });

      const luckinsService = TestBed.get(LuckinsSearchService);
      spyOn(luckinsService, 'checkForPriceUpdate').and.returnValue(cold('#', {}, 'error!'));

      expect(luckinsEffects.checkForPriceUpdates$).toBeObservable(
        hot('a', { a: LuckinsActions.luckinsLoadError({ payload: 'error!' }) })
      );
    });
  });

  describe('applyPriceUpdate$', () => {
    it('should return applyPriceUpdateSuccess action', () => {
      actions$ = hot('a', { a: LuckinsActions.applyPriceUpdate() });

      const luckinsServiceStub = TestBed.get(LuckinsSearchService);
      spyOn(luckinsServiceStub, 'applyPriceUpdate').and.returnValue(of([<any>{}]));

      const luckinsFacadeStub = TestBed.get(LuckinsFacade);
      luckinsFacadeStub.priceUpdatesResults$ = of([<any>{}]);

      expect(luckinsEffects.applyPriceUpdate$).toBeObservable(
        hot('a', { a: LuckinsActions.applyPriceUpdateSuccess() })
      );
    });

    it('should emit applyPriceUpdateFailed and luckinsLoadError when an error occurs', () => {
      actions$ = hot('a', { a: LuckinsActions.applyPriceUpdate() });

      const luckinsServiceStub = TestBed.get(LuckinsSearchService);
      spyOn(luckinsServiceStub, 'applyPriceUpdate').and.returnValue(cold('#', {}, 'error!'));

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

      luckinsEffects.loadError$.subscribe();

      expect(spyOnSetError).toHaveBeenCalledWith(payloadError);
    });
  });
});
