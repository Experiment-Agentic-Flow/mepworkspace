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
import { LuckinsPriceUpdateService } from '../services/luckins-price-update.service';
import { LuckinsConfig } from '../config/luckins.config';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';

describe('LuckinsEffects', () => {
  let actions$: Observable<any>;

  const luckinsPriceUpdateService: LuckinsPriceUpdateService = <any>{
    checkForPriceUpdate() {},
    applyPriceUpdate() {},
    setError: () => {},
  };

  const luckinsFacadeMock: LuckinsFacade = <any>{
    priceUpdatesResults$: of(),
  };

  const stateServiceMock: StateService = <any>{
    get selectedEstimateId$() {
      return of('estimate-Id');
    },
    get summaryLuckinsPricedItems$() {
      return;
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        LuckinsEffects,
        { provide: LuckinsConfig, useValue: {} },
        { provide: LuckinsPriceUpdateService, useFactory: () => luckinsPriceUpdateService },
        { provide: LuckinsFacade, useFactory: () => luckinsFacadeMock },
        { provide: StateService, useFactory: () => stateServiceMock },
        { provide: LogsFacade, useValue: {} },
        provideMockActions(() => actions$),
      ],
    });
  });

  describe('checkForPriceUpdates$', () => {
    it('should return a priceUpdatesLoaded action with payload when summaryLuckinsPricedItems has values', () => {
      actions$ = hot('a', { a: LuckinsActions.checkForPriceUpdates() });

      const stateService: StateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'summaryLuckinsPricedItems$').and.returnValue(of([<any>{}]));

      const luckinsService = TestBed.inject(LuckinsPriceUpdateService);
      spyOn(luckinsService, 'checkForPriceUpdate').and.returnValue(of([<any>{ price: 12 }]));

      const luckinsEffects = TestBed.inject(LuckinsEffects);
      expect(luckinsEffects.checkForPriceUpdates$).toBeObservable(
        hot('a', { a: LuckinsActions.priceUpdatesLoaded({ payload: [<any>{ price: 12 }] }) })
      );
    });

    it('should emit a luckinsLoadError when an error occurs', () => {
      actions$ = hot('a', { a: LuckinsActions.checkForPriceUpdates() });

      const stateService: StateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'summaryLuckinsPricedItems$').and.returnValue(of([<any>{}]));

      const luckinsService = TestBed.inject(LuckinsPriceUpdateService);
      spyOn(luckinsService, 'checkForPriceUpdate').and.returnValue(cold('#', {}, 'error!'));

      const luckinsEffects = TestBed.inject(LuckinsEffects);

      const expectedAction = LuckinsActions.luckinsError({
        payload: { message: 'Unable to check for price updates', error: 'error!' },
      });
      expect(luckinsEffects.checkForPriceUpdates$).toBeObservable(hot('a', { a: expectedAction }));
    });

    it('should return an EMPTY observable and not call checkForPriceUpdate when summaryLuckinsPricedItems is null', () => {
      actions$ = of(LuckinsActions.checkForPriceUpdates());

      const stateService: StateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'summaryLuckinsPricedItems$').and.returnValue(of(null));

      const luckinsService = TestBed.inject(LuckinsPriceUpdateService);
      const luckinsServiceSpy = spyOn(luckinsService, 'checkForPriceUpdate');

      const luckinsEffects = TestBed.inject(LuckinsEffects);

      const result = [];
      luckinsEffects.checkForPriceUpdates$.subscribe((res) => {
        result.push(res);
      });

      expect(result.length).toEqual(0);
      expect(luckinsServiceSpy).not.toHaveBeenCalled();
    });

    it('should return an EMPTY observable and not call checkForPriceUpdate when summaryLuckinsPricedItems is empty', () => {
      actions$ = of(LuckinsActions.checkForPriceUpdates());

      const stateService: StateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'summaryLuckinsPricedItems$').and.returnValue(of([]));

      const luckinsService = TestBed.inject(LuckinsPriceUpdateService);
      const luckinsServiceSpy = spyOn(luckinsService, 'checkForPriceUpdate');

      const luckinsEffects = TestBed.inject(LuckinsEffects);

      const result = [];
      luckinsEffects.checkForPriceUpdates$.subscribe((res) => {
        result.push(res);
      });

      expect(result.length).toEqual(0);
      expect(luckinsServiceSpy).not.toHaveBeenCalled();
    });

    it('should return an EMPTY observable and not call checkForPriceUpdate on cancelCheckForPriceUpdates', () => {
      actions$ = of(LuckinsActions.cancelCheckForPriceUpdates());

      const stateService: StateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'summaryLuckinsPricedItems$').and.returnValue(of([<any>{}]));

      const luckinsService = TestBed.inject(LuckinsPriceUpdateService);
      const luckinsServiceSpy = spyOn(luckinsService, 'checkForPriceUpdate');

      const luckinsEffects = TestBed.inject(LuckinsEffects);

      const result = [];
      luckinsEffects.checkForPriceUpdates$.subscribe((res) => {
        result.push(res);
      });

      expect(result.length).toEqual(0);
      expect(luckinsServiceSpy).not.toHaveBeenCalled();
    });
  });

  describe('applyPriceUpdate$', () => {
    it('should return applyPriceUpdateSuccess action', () => {
      actions$ = hot('a', { a: LuckinsActions.applyPriceUpdate() });

      const luckinsService = TestBed.inject(LuckinsPriceUpdateService);
      spyOn(luckinsService, 'applyPriceUpdate').and.returnValue(of(false));

      const luckinsFacade = TestBed.inject(LuckinsFacade);
      luckinsFacade.priceUpdatesResults$ = of([<any>{}]);

      const luckinsEffects = TestBed.inject(LuckinsEffects);

      expect(luckinsEffects.applyPriceUpdate$).toBeObservable(
        hot('a', { a: LuckinsActions.applyPriceUpdateSuccess() })
      );
    });

    it('should emit applyPriceUpdateFailed and luckinsLoadError when an error occurs', () => {
      actions$ = hot('a', { a: LuckinsActions.applyPriceUpdate() });

      const luckinsServiceStub = TestBed.inject(LuckinsPriceUpdateService);
      spyOn(luckinsServiceStub, 'applyPriceUpdate').and.returnValue(cold('#', {}, 'error!'));

      const luckinsFacadeStub = TestBed.inject(LuckinsFacade);
      luckinsFacadeStub.priceUpdatesResults$ = of([<any>{}]);

      const luckinsEffects = TestBed.inject(LuckinsEffects);

      expect(luckinsEffects.applyPriceUpdate$).toBeObservable(
        hot('(ab)', {
          a: LuckinsActions.applyPriceUpdateFailed(),
          b: LuckinsActions.luckinsError({ payload: { message: 'Failed to apply price updates', error: 'error!' } }),
        })
      );
    });
  });

  describe('loadError$', () => {
    it('should call log the error message and error', () => {
      const payloadError = { message: 'error message', error: 'error-stack' };
      actions$ = of(LuckinsActions.luckinsError({ payload: payloadError }));

      const logsFacade = TestBed.inject(LogsFacade);
      logsFacade.saveLog = jasmine.createSpy('saveLog');

      const luckinsEffects = TestBed.inject(LuckinsEffects);

      luckinsEffects.loadError$.subscribe();

      expect(logsFacade.saveLog).toHaveBeenCalledWith('error message', 'error-stack');
    });
  });
});
