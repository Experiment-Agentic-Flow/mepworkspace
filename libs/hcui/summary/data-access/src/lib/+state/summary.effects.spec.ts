import { TestBed } from '@angular/core/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { ngrxSignalr, SummaryEffects } from './summary.effects';
import {
  LoadSummaryNotification,
  SummaryNotificationLoaded,
  SummaryNotificationError,
  ApplyPricingUpdateforEstimateLineItems,
  ApplyPricingUpdateforEstimateLineItemsSuccess,
  ApplyPricingUpdateforEstimateLineItemsError,
  AlternateItemSelected,
  GetReplacedItemDetailSuccess,
  GetReplacedItemDetailError,
  StartPricingUpdate,
  PricingUpdateDisconnected,
  EstimateLineItemsRetrieved,
  PricingUpdateFailed,
  NewPricesRetrieved,
  ComputedNewPricesForEstimateLineItems,
  ComputedNewPricesAssemblyLineItems,
  PricingUpdateCompleted,
} from './summary.actions';

// !! Dev Note: Dependencies on other data-access libs should be avoided where possible as this usually points to an unwanted coupling.
// In this instance the summary API currently has hard depedencies on the estimate and drawing models and cannot be avoided.
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateLineItemSummaryService } from '../services/estimate-line-item-summary.service';
import { SummaryNotification } from '../models/summary-notification-model';
import { SummaryFacade } from './summary.facade';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';
import { ReplacedItemDetail } from '../models/replaced-item-detail.model';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { summaryQuery } from './summary.selectors';
import { SummaryDataAccessConfig } from '../config/summary.config';
import { ISignalRHub, signalrDisconnected, signalrHubUnstarted } from 'ngrx-signalr-core';
import { hot } from 'jasmine-marbles';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';

describe('SummaryEffects', () => {
  let actions$: ReplaySubject<any>;

  const configStub = {
    contentProcurementManagerURI: '',
    pricingUpdateHubConfig: { hubName: 'pricingUpdateTest', url: 'test_url' },
  } as SummaryDataAccessConfig;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    const estimateLineItemSummaryService = MockService(EstimateLineItemSummaryService, {
      getNotifications() {
        return of();
      },
      getEstimateLineItemsForPriceUpdate() {
        return of([]);
      },
      applyEstimateLineItemsForPriceUpdate() {
        return of();
      },
      getReplacedItemDetail() {
        return EMPTY;
      },
    });

    const estimatesFacade = {
      selectedEstimate$: EMPTY,
      selectedEstimateId$: EMPTY,
    };

    const summaryFacade = MockService(SummaryFacade, {
      priceUpdateEstimateLineItems$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        SummaryEffects,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        provideMockActions(() => actions$),
        provideMockStore({}),
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        { provide: SummaryFacade, useFactory: () => summaryFacade },
        { provide: EstimateLineItemSummaryService, useFactory: () => estimateLineItemSummaryService },
        { provide: SummaryDataAccessConfig, useFactory: () => configStub },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('listenToPricingUpdateEvents$', () => {
    [
      {
        eventName: 'EstimateLineItemsRetrieved',
        action: new EstimateLineItemsRetrieved('en.summaryFeature.estimateLineItemsRetrieved'),
      },
      { eventName: 'NewPricesRetrieved', action: new NewPricesRetrieved('en.summaryFeature.newPricesRetrieved') },
      {
        eventName: 'ComputedNewPricesForEstimateLineItems',
        action: new ComputedNewPricesForEstimateLineItems('en.summaryFeature.computedNewPricesForEstimateLineItems'),
      },
      {
        eventName: 'ComputedNewPricesAssemblyLineItems',
        action: new ComputedNewPricesAssemblyLineItems('en.summaryFeature.computedNewPricesAssemblyLineItems'),
      },
      {
        eventName: 'PricingUpdateCompleted',
        action: new PricingUpdateCompleted('en.summaryFeature.pricingUpdateCompleted'),
      },
      { eventName: 'PricingUpdateFailed', action: new PricingUpdateFailed() },
    ].forEach((input) => {
      it(`should start hub, handle ${input.eventName} event`, () => {
        const hub = {
          on: jasmine.createSpy('hub.on').and.callFake((eventName) => {
            if (eventName === input.eventName) {
              return of(EMPTY);
            } else {
              return EMPTY;
            }
          }),
        };

        spyOn(ngrxSignalr, 'switchMapHubToAction').and.callFake(((callback) => {
          const result = callback({ hub });
          return () => result;
        }) as any);
        spyOn(ngrxSignalr, 'startSignalRHub').and.callFake(((_hub: ISignalRHub) => {
          return {
            type: 'fake-startSignalRHub',
            hub: hub,
          };
        }) as any);

        actions$.next(signalrHubUnstarted(configStub.pricingUpdateHubConfig));

        const subject = TestBed.inject(SummaryEffects);

        expect(subject.listenToPricingUpdateEvents$).toBeObservable(
          hot('(ab|)', {
            a: input.action,
            b: { type: 'fake-startSignalRHub', hub },
          })
        );
      });
    });
  });

  describe('hubDisconnected$', () => {
    it('should return PricingUpdateDisconnected on signalrDisconnected', () => {
      actions$.next(signalrDisconnected(configStub.pricingUpdateHubConfig));
      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.hubDisconnected$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([new PricingUpdateDisconnected()]);
    });
  });

  describe('startUpdatePricing$', () => {
    it('should start pricing update and return no action', () => {
      const estLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      const manufacturerUpdateModel = { groupId: '', estimateId: '' };
      spyOn(estLineItemSummaryService, 'startPricingUpdate')
        .withArgs(manufacturerUpdateModel)
        .and.returnValue(of(EMPTY));

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.startUpdatePricing$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new StartPricingUpdate(manufacturerUpdateModel));

      // Assert
      expect(emits).toEqual([{ type: 'NO_ACTION' }]);
    });
  });

  describe('loadSummaryNotifications$', () => {
    it('should dispatch a SummaryNotificationLoaded action when summary notifications was successfully retrieved', () => {
      const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });
      const summaryNotification: SummaryNotification = {
        missingLaborCount: 0,
        missingNetPriceCount: 0,
      };
      const estLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);

      spyOn(estLineItemSummaryService, 'getNotifications').and.returnValue(of(summaryNotification));

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.loadSummaryNotifications$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new LoadSummaryNotification());

      // Assert
      expect(emits).toEqual([new SummaryNotificationLoaded(<any>summaryNotification)]);
    });

    it('should catch error while get summary missing price/labor notifications', () => {
      const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });
      const estLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estLineItemSummaryService, 'getNotifications').withArgs('estimate-id').and.returnValue(throwError('error'));

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.loadSummaryNotifications$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new LoadSummaryNotification());

      // Assert
      expect(emits).toEqual([new SummaryNotificationError('error')]);
    });
  });

  describe('applyPricingUpdateforEstimateLineItems$', () => {
    it('should dispatch a ApplyPricingUpdateforEstimateLineItemsSuccess action when the price update was successfull', () => {
      const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
      estimateFacade.selectedEstimateId$ = of('estimate-id');

      const summaryFacade = TestBed.inject(SummaryFacade);
      const update: EstimateLineItemPriceUpdate[] = [
        {
          itemId: '1',
          catalog: 'luckins',
          labor: 10,
          unitPrice: 20,
          sizeString: '1',
        },
      ];
      summaryFacade.priceUpdateEstimateLineItems$ = of(<any>update);

      const estLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estLineItemSummaryService, 'applyEstimateLineItemsForPriceUpdate').and.returnValue(of(true));

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.applyPricingUpdateforEstimateLineItems$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new ApplyPricingUpdateforEstimateLineItems());

      // Assert
      expect(emits).toEqual(
        jasmine.arrayContaining([new ApplyPricingUpdateforEstimateLineItemsSuccess('estimate-id')])
      );
    });

    it('should dispatch a LoadSummaryNotifications action when the price update was successfull', () => {
      const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
      estimateFacade.selectedEstimateId$ = of('estimate-id');

      const summaryFacade = TestBed.inject(SummaryFacade);
      const update: EstimateLineItemPriceUpdate[] = [];
      summaryFacade.priceUpdateEstimateLineItems$ = of(<any>update);

      const estLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estLineItemSummaryService, 'applyEstimateLineItemsForPriceUpdate').and.returnValue(of(true));

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.applyPricingUpdateforEstimateLineItems$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new ApplyPricingUpdateforEstimateLineItems());

      // Assert
      expect(emits).toEqual(jasmine.arrayContaining([new LoadSummaryNotification()]));
    });

    it('should catch error while pricing update for estimate line items', () => {
      const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
      estimateFacade.selectedEstimateId$ = of('estimate-id');

      const summaryFacade = TestBed.inject(SummaryFacade);
      const update: EstimateLineItemPriceUpdate[] = [
        {
          itemId: '1',
          catalog: 'luckins',
          labor: 10,
          unitPrice: 20,
          sizeString: '1',
        },
      ];
      summaryFacade.priceUpdateEstimateLineItems$ = of(<any>update);

      const estLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(estLineItemSummaryService, 'applyEstimateLineItemsForPriceUpdate').and.returnValue(throwError('error'));

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.applyPricingUpdateforEstimateLineItems$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new ApplyPricingUpdateforEstimateLineItems());

      // Assert
      expect(emits).toEqual([new ApplyPricingUpdateforEstimateLineItemsError('error')]);
    });
  });

  describe('getReplacedItemDetail$', () => {
    it('should dispatch a GetReplacedItemDetailSuccess action when replaced item detail got success on alternate item selected', () => {
      const replacedId = '1';
      const replacedItemDetail = {} as ReplacedItemDetail;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(summaryQuery.getReplacedItemDetails, []);
      const lineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(lineItemSummaryService, 'getReplacedItemDetail')
        .withArgs(replacedId)
        .and.returnValue(of(replacedItemDetail));

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.getReplacedItemDetail$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new AlternateItemSelected(replacedId));

      // Assert
      expect(emits[0]).toEqual(new GetReplacedItemDetailSuccess(replacedItemDetail, true));
    });

    it('should dispatch a GetReplacedItemDetailSuccess action when previous selected alternate item is selected', () => {
      const replacedId = '1';
      const replacedItemDetail = { id: replacedId } as ReplacedItemDetail;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(summaryQuery.getReplacedItemDetails, [replacedItemDetail]);

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.getReplacedItemDetail$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new AlternateItemSelected(replacedId));

      // Assert
      expect(emits[0]).toEqual(new GetReplacedItemDetailSuccess(replacedItemDetail));
    });

    it('should dispatch a GetReplacedItemDetailError action when replaced item detail got failure on alternate item selected', () => {
      const replacedId = '1';
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(summaryQuery.getReplacedItemDetails, []);
      const lineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      spyOn(lineItemSummaryService, 'getReplacedItemDetail').withArgs(replacedId).and.returnValue(throwError('error'));

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.getReplacedItemDetail$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new AlternateItemSelected(replacedId));

      // Assert
      expect(emits[0]).toEqual(new GetReplacedItemDetailError());
    });
  });
});
