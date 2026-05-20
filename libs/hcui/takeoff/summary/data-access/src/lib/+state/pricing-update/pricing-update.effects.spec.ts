import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, ReplaySubject, of } from 'rxjs';
import * as pricingUpdateActions from './pricing-update.actions';
import { PricingUpdateEffects, ngrxSignalr } from './pricing-update.effects';
import { PRICING_UPDATE_SIGNALR_BASE_CONFIG } from '@hcworkspace/hcui/takeoff/summary/tokens';
import { PricingUpdateStatus } from '../../models/pricing-update-status.model';
import { ISignalRHub, signalrConnected, signalrDisconnected, signalrHubUnstarted } from 'ngrx-signalr-core';
import { PricingUpdateService } from '../../services/pricing-update.service';

describe('PricingUpdateEffects', () => {
  let actions$: ReplaySubject<any>;

  const pricingUpdateHubConfig = { hubName: 'pricingUpdateTest', url: 'test_url', connectionId: 'test_connectionId' };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const pricingUpdateService = MockService(PricingUpdateService, {
      applyPricingUpdates() {
        return EMPTY;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        PricingUpdateEffects,
        provideMockActions(() => actions$),
        provideMockStore({}),
        { provide: PricingUpdateService, useFactory: () => pricingUpdateService },
        { provide: PRICING_UPDATE_SIGNALR_BASE_CONFIG, useFactory: () => pricingUpdateHubConfig },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('createpricingUpdateConnection$', () => {
    it('createpricingUpdateConnection should dispatch a createSignalRHub action', () => {
      jest.spyOn(ngrxSignalr, 'createSignalRHub');

      const subject = TestBed.inject(PricingUpdateEffects);

      const pricingUpdateId = 'pricingUpdateId';
      const emits = [];
      subject.createPricingUpdateConnection$.subscribe((result) => emits.push(result));

      const expectedHubConnection = {
        url: `${pricingUpdateHubConfig.url}?groupId=${pricingUpdateId}`,
        hubName: pricingUpdateHubConfig.hubName,
        automaticReconnect: true,
      };

      // Act
      actions$.next(
        pricingUpdateActions.createPricingUpdateConnection({ pricingUpdateId })
      );

      // Assert
      expect(emits[0]).toEqual(ngrxSignalr.createSignalRHub(expectedHubConnection));
    });
  });

  describe('disconnectpricingUpdate$', () => {
    it('disconnectpricingUpdate should dispatch a stopSignalRHub action', () => {
      jest.spyOn(ngrxSignalr, 'stopSignalRHub');

      const subject = TestBed.inject(PricingUpdateEffects);

      const pricingUpdateId = 'pricingUpdateId';
      const emits = [];
      subject.disconnectPricingUpdateConnection$.subscribe((result) => emits.push(result));

      const expectedHubConnection = {
        url: `${pricingUpdateHubConfig.url}?groupId=${pricingUpdateId}`,
        hubName: pricingUpdateHubConfig.hubName,
      };

      // Act
      actions$.next(pricingUpdateActions.disconnectPricingUpdate({ pricingUpdateId }));

      // Assert
      expect(emits[0]).toEqual(ngrxSignalr.stopSignalRHub(expectedHubConnection));
    });
  });

  describe('listenToPricingUpdateEvents$', () => {
    [
      {
        eventName: PricingUpdateStatus.CheckingPrices,
        eventData: { pricingSource: 'testSource' },
        event: pricingUpdateActions.checkingPrices({ pricingSource: 'testSource' }),
      },
      {
        eventName: PricingUpdateStatus.ApplyingPrices,
        eventData: { pricingSource: 'testSource' },
        event: pricingUpdateActions.applyingPrices({ pricingSource: 'testSource' }),
      },
      {
        eventName: PricingUpdateStatus.PricingUpdateCompleted,
        eventData: {},
        event: pricingUpdateActions.pricingUpdateCompleted(),
      },
      {
        eventName: PricingUpdateStatus.PricingUpdateFailed,
        eventData: {},
        event: pricingUpdateActions.pricingUpdateFailed(),
      },
    ].forEach((input) => {
      it(`should start hub, handle ${input.eventName} event`, () => {
        const hub = {
          on: jest
            .fn()
            .mockName('hub.on')
            .mockImplementation((eventName) => {
              if (eventName === input.eventName) {
                return of(input.eventData);
              } else {
                return EMPTY;
              }
            }),
        };

        jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
          const result = callback({ hub });
          return () => result;
        }) as any);
        jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
          return {
            type: 'fake-startSignalRHub',
            hub: hub,
          };
        }) as any);

        actions$.next(signalrHubUnstarted(pricingUpdateHubConfig));

        const subject = TestBed.inject(PricingUpdateEffects);

        expect(subject.listenForPricingUpdateEvents$).toBeObservable(
          hot('(ab|)', {
            a: input.event,
            b: { type: 'fake-startSignalRHub', hub },
          })
        );
      });
    });
  });

  describe('hubConnected$', () => {
    it('should return PricingUpdateConnected on signalrConnected', () => {
      actions$.next(signalrConnected(pricingUpdateHubConfig));
      const subject = TestBed.inject(PricingUpdateEffects);

      const emits = [];
      subject.hubConnected$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([pricingUpdateActions.pricingUpdateConnected()]);
    });
  });

  describe('hubDisconnected$', () => {
    it('should return PricingUpdateDisconnected on signalrDisconnected', () => {
      actions$.next(signalrDisconnected(pricingUpdateHubConfig));
      const subject = TestBed.inject(PricingUpdateEffects);

      const emits = [];
      subject.hubDisconnected$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([pricingUpdateActions.pricingUpdateDisconnected()]);
    });
  });

  describe('applypricingUpdates$', () => {
    it('should start pricing update and return no action', () => {
      const pricingUpdateService = TestBed.inject(PricingUpdateService);
      jest
        .spyOn(pricingUpdateService, 'applyPricingUpdates')
        .mockImplementation((groupId: string, estimateId: string, overwriteEstimatePrices: boolean) => {
          if (groupId === 'groupId' && estimateId === 'estimateId' && overwriteEstimatePrices === false) {
            return of(EMPTY);
          }
        });

      const subject = TestBed.inject(PricingUpdateEffects);

      const emits = [];
      subject.applyPricingUpdates$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(
        pricingUpdateActions.applyPricingUpdates({
          pricingUpdateId: 'groupId',
          estimateId: 'estimateId',
          overwriteEstimatePrices: false,
        })
      );

      // Assert
      expect(emits).toEqual([{ type: 'NO_ACTION' }]);
    });
  });
});
