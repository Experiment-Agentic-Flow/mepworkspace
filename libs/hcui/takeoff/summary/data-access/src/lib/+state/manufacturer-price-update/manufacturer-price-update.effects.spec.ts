import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, ReplaySubject, of } from 'rxjs';
import * as ManufacturerPriceUpdateActions from './manufacturer-price-update.actions';
import { ManufacturerPriceUpdateEffects, ngrxSignalr } from './manufacturer-price-update.effects';
import { PRICING_UPDATE_SIGNALR_BASE_CONFIG } from '@hcworkspace/hcui/takeoff/summary/tokens';
import { ManufacturerPriceUpdateService } from '../../services/manufacturer-price-update.service';
import { ManufacturerPriceUpdateStatus } from '../../models/manufacturer-price-update-status.model';
import { ISignalRHub, signalrConnected, signalrDisconnected, signalrHubUnstarted } from 'ngrx-signalr-core';

describe('ManufacturerPriceUpdateEffects', () => {
  let actions$: ReplaySubject<any>;

  const pricingUpdateHubConfig = { hubName: 'pricingUpdateTest', url: 'test_url', connectionId: 'test_connectionId' };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const manufacturerPriceUpdateService = MockService(ManufacturerPriceUpdateService, {
      manufacturerPricingUpdate() {
        return EMPTY;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        ManufacturerPriceUpdateEffects,
        provideMockActions(() => actions$),
        provideMockStore({}),
        { provide: ManufacturerPriceUpdateService, useFactory: () => manufacturerPriceUpdateService },
        { provide: PRICING_UPDATE_SIGNALR_BASE_CONFIG, useFactory: () => pricingUpdateHubConfig },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('createManufacturerPriceUpdateConnection$', () => {
    it('createManufacturerPriceUpdateConnection should dispatch a createSignalRHub action', () => {
      jest.spyOn(ngrxSignalr, 'createSignalRHub');

      const subject = TestBed.inject(ManufacturerPriceUpdateEffects);

      const manufacturerPriceUpdateId = 'manufacturerPriceUpdateId';
      const emits = [];
      subject.createManufacturerPriceUpdateConnection$.subscribe((result) => emits.push(result));

      const expectedHubConnection = {
        url: `${pricingUpdateHubConfig.url}?groupId=${manufacturerPriceUpdateId}`,
        hubName: pricingUpdateHubConfig.hubName,
        automaticReconnect: true,
      };

      // Act
      actions$.next(
        ManufacturerPriceUpdateActions.createManufacturerPriceUpdateConnection({ manufacturerPriceUpdateId })
      );

      // Assert
      expect(emits[0]).toEqual(ngrxSignalr.createSignalRHub(expectedHubConnection));
    });
  });

  describe('disconnectManufacturerPriceUpdate$', () => {
    it('disconnectManufacturerPriceUpdate should dispatch a stopSignalRHub action', () => {
      jest.spyOn(ngrxSignalr, 'stopSignalRHub');

      const subject = TestBed.inject(ManufacturerPriceUpdateEffects);

      const manufacturerPriceUpdateId = 'manufacturerPriceUpdateId';
      const emits = [];
      subject.disconnectManufacturerPriceUpdate$.subscribe((result) => emits.push(result));

      const expectedHubConnection = {
        url: `${pricingUpdateHubConfig.url}?groupId=${manufacturerPriceUpdateId}`,
        hubName: pricingUpdateHubConfig.hubName,
      };

      // Act
      actions$.next(ManufacturerPriceUpdateActions.disconnectManufacturerPriceUpdate({ manufacturerPriceUpdateId }));

      // Assert
      expect(emits[0]).toEqual(ngrxSignalr.stopSignalRHub(expectedHubConnection));
    });
  });

  describe('listenToPricingUpdateEvents$', () => {
    [
      {
        eventName: ManufacturerPriceUpdateStatus.CheckingPrices,
        action: ManufacturerPriceUpdateActions.checkingPrices(),
      },
      {
        eventName: ManufacturerPriceUpdateStatus.RetrievingEstimateLineItems,
        action: ManufacturerPriceUpdateActions.checkingPrices(),
      },
      {
        eventName: ManufacturerPriceUpdateStatus.ApplyingPrices,
        action: ManufacturerPriceUpdateActions.applyingPrices(),
      },
      {
        eventName: ManufacturerPriceUpdateStatus.PricingUpdateCompleted,
        action: ManufacturerPriceUpdateActions.pricingUpdateCompleted(),
      },
      {
        eventName: ManufacturerPriceUpdateStatus.PricingUpdateFailed,
        action: ManufacturerPriceUpdateActions.pricingUpdateFailed(),
      },
    ].forEach((input) => {
      it(`should start hub, handle ${input.eventName} event`, () => {
        const hub = {
          on: jest
            .fn()
            .mockName('hub.on')
            .mockImplementation((eventName) => {
              if (eventName === input.eventName) {
                return of(EMPTY);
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

        const subject = TestBed.inject(ManufacturerPriceUpdateEffects);

        expect(subject.listenToPricingUpdateEvents$).toBeObservable(
          hot('(ab|)', {
            a: input.action,
            b: { type: 'fake-startSignalRHub', hub },
          })
        );
      });
    });
  });

  describe('hubConnected$', () => {
    it('should return ManufacturerPricingUpdateConnected on signalrConnected', () => {
      actions$.next(signalrConnected(pricingUpdateHubConfig));
      const subject = TestBed.inject(ManufacturerPriceUpdateEffects);

      const emits = [];
      subject.hubConnected$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([ManufacturerPriceUpdateActions.manufacturerPricingUpdateConnected()]);
    });
  });

  describe('hubDisconnected$', () => {
    it('should return ManufacturerPricingUpdateDisconnected on signalrDisconnected', () => {
      actions$.next(signalrDisconnected(pricingUpdateHubConfig));
      const subject = TestBed.inject(ManufacturerPriceUpdateEffects);

      const emits = [];
      subject.hubDisconnected$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([ManufacturerPriceUpdateActions.manufacturerPricingUpdateDisconnected()]);
    });
  });

  describe('ManufacturerPricingUpdate$', () => {
    it('should start manufacturer pricing update and return no action', () => {
      const manufacturerPriceUpdateService = TestBed.inject(ManufacturerPriceUpdateService);
      jest
        .spyOn(manufacturerPriceUpdateService, 'manufacturerPricingUpdate')
        .mockImplementation((groupId: string, estimateId: string, acceptMockPriceUpdates: boolean) => {
          if (groupId === 'groupId' && estimateId === 'estimateId' && acceptMockPriceUpdates) {
            return of(EMPTY);
          }
        });

      const subject = TestBed.inject(ManufacturerPriceUpdateEffects);

      const emits = [];
      subject.manufacturerPricingUpdate$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(
        ManufacturerPriceUpdateActions.manufacturerPricingUpdate({
          groupId: 'groupId',
          estimateId: 'estimateId',
          acceptMockPriceUpdates: true,
        })
      );

      // Assert
      expect(emits).toEqual([{ type: 'NO_ACTION' }]);
    });
  });

  describe('applyManufacturerPriceUpdates$', () => {
    it('should start manufacturer pricing update and return no action', () => {
      const manufacturerPriceUpdateService = TestBed.inject(ManufacturerPriceUpdateService);
      jest
        .spyOn(manufacturerPriceUpdateService, 'applyManufacturerPriceUpdates')
        .mockImplementation((groupId: string, estimateId: string, requestId: string) => {
          if (groupId === 'groupId' && estimateId === 'estimateId' && requestId === 'requestId') {
            return of(EMPTY);
          }
        });

      const subject = TestBed.inject(ManufacturerPriceUpdateEffects);

      const emits = [];
      subject.applyManufacturerPriceUpdates$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(
        ManufacturerPriceUpdateActions.applyManufacturerPriceUpdates({
          groupId: 'groupId',
          estimateId: 'estimateId',
          requestId: 'requestId',
        })
      );

      // Assert
      expect(emits).toEqual([{ type: 'NO_ACTION' }]);
    });
  });
});
