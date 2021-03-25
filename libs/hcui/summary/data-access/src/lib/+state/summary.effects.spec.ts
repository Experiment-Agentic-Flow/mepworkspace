import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { DataPersistence } from '@nrwl/angular';
import { hot, cold } from '@nrwl/angular/testing';
import { SummaryEffects } from './summary.effects';
import {
  SummaryLoaded,
  SummaryLoadError,
  LoadSummary,
  SaveSummary,
  SummarySaveError,
  ApplyPricingUpdate,
  ApplyPricingUpdateError,
  ApplyPricingUpdateSuccess,
  SaveAndRefreshPage,
  RequestVendorQuote,
  RequestVendorQuoteSent,
  RequestVendorQuoteError,
  LoadSummaryNotification,
  SummaryNotificationLoaded,
  SummaryNotificationError,
  ApplyPricingUpdateforEstimateLineItems,
  ApplyPricingUpdateforEstimateLineItemsSuccess,
  ApplyPricingUpdateforEstimateLineItemsError,
  SummaryFilterApplied,
  FilterSummaryMissingPriceItems,
  FilterSummaryPricingUpdateItems,
  FilterSummaryMissingLaborItems,
} from './summary.actions';
import { SummaryService } from '../services/summary.service';
import { TakeoffSummary } from '../models/takeoff-summary.model';
import { PricedItem } from '../models/priced-item.model';
import { TranslocoService } from '@ngneat/transloco';

import { ToastService } from '@hcworkspace/utils-common';
import { LogsFacade } from '@hcworkspace/logger';
// !! Dev Note: Dependencies on other data-access libs should be avoided where possible as this usually points to an unwanted coupling.
// In this instance the summary API currently has hard depedencies on the estimate and drawing models and cannot be avoided.
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Drawing, DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { EstimateLineItemSummaryService } from '../services/estimate-line-item-summary.service';
import { SummaryNotification } from '../models/summary-notification-model';
import { SummaryFacade } from './summary.facade';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';
import { Store } from '@ngrx/store';
import { SummaryState, SUMMARY_FEATURE_KEY } from './summary.reducer';

describe('SummaryEffects', () => {
  let actions$: ReplaySubject<any>;
  const ERROR_MSG = 'No Error Available';
  const createDrawings = (id: string, name = '', estimateId = ''): Drawing =>
    <any>{
      id: id,
      name: name,
      estimateId: estimateId,
    };
  const initialState = {
    license: {
      productSku: 'sku',
    },
    customer: {
      customer: {
        accountId: '123',
        accountName: 'accname',
        sku: 'sku',
      },
    },
    summary: {
      summary: {
        id: 'summary-id',
        pricedItems: [],
      },
    },
    estimates: {
      estimateList: [<any>{ id: 'id112', status: 'Pending', measurementSystem: 'US' }],
      selectedId: 'id112',
    },
    drawings: {
      drawingsList: [
        createDrawings('DRAWING-AAA', '123'),
        createDrawings('DRAWING-BBB', '456'),
        createDrawings('DRAWING-CCC', '789'),
      ],
      selectedId: 'DRAWING-BBB',
      error: ERROR_MSG,
      loaded: true,
    },
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    const summaryService: SummaryService = <any>{
      getSummaryWithDrawings() {
        return of();
      },
      putSummaryWithDrawings() {
        return of();
      },
      postVendorQuote() {
        return of();
      },
    };

    const estimateLineItemSummaryService: EstimateLineItemSummaryService = <any>{
      getNotifications() {
        return of();
      },
      getEstimateLineItemsForPriceUpdate() {
        return of([]);
      },
      applyEstimateLineItemsForPriceUpdate() {
        return of();
      },
      applySummaryItemsFilter() {},
    };

    const mepAuthenticateFacadeStub = {
      isAuthenticated$: of(true),
    };

    const toastServiceStub = <any>{
      error(message: string) {},
      success() {},
    };

    const translocoServiceStub: TranslocoService = <any>{
      translate() {},
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    const estimatesFacade = {
      selectedEstimate$: EMPTY,
      selectedEstimateId$: EMPTY,
    };

    const drawingsFacade = {
      allDrawings$: EMPTY,
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SummaryEffects,
        DataPersistence,
        provideMockStore({ initialState }),
        provideMockActions(() => actions$),
        { provide: SummaryService, useFactory: () => summaryService },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: LogsFacade, useValue: { saveLog: () => {} } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: EstimateLineItemSummaryService, useFactory: () => estimateLineItemSummaryService },
      ],
    });
  });

  describe('loadSummary$', () => {
    it('should call getSummaryWithDrawings with the estimate id and list of drawings', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of([]);

      const summaryService = TestBed.inject(SummaryService);
      const getSummarySpy = spyOn(summaryService, 'getSummaryWithDrawings');

      const subject = TestBed.inject(SummaryEffects);
      subject.loadSummary$.subscribe();

      // Act
      actions$.next(new LoadSummary());

      // Assert
      expect(getSummarySpy).toHaveBeenCalledWith([], { id: 'estimate-id' });
    });

    it('should dispatch a SummaryLoaded action when summary was successfully retrieved', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of([]);

      const pricedItem: PricedItem = <any>{
        id: 'id',
      };

      const summary: TakeoffSummary = {
        id: '1',
        materialTotal: 0,
        totalLaborHours: 0,
        pricedItems: [pricedItem],
      };
      const summaryService = TestBed.inject(SummaryService);
      spyOn(summaryService, 'getSummaryWithDrawings').and.returnValue(of(summary));

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.loadSummary$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new LoadSummary());

      // Assert
      expect(emits).toEqual([new SummaryLoaded(<any>summary)]);
    });

    it('should handle errors by returning a SummaryLoadError action and notify the user', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of([]);

      const summaryService = TestBed.inject(SummaryService);
      spyOn(summaryService, 'getSummaryWithDrawings').and.returnValue(throwError('error loading priced items'));

      const subject = TestBed.inject(SummaryEffects);

      // Act
      actions$.next(new LoadSummary());

      // Assert
      expect(subject.loadSummary$).toBeObservable(hot('a', { a: new SummaryLoadError('error loading priced items') }));
    });
  });

  describe('saveSummary$', () => {
    it('should call putSummaryWithDrawings with summary from state', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of([]);

      const summaryService = TestBed.inject(SummaryService);
      const subject = TestBed.inject(SummaryEffects);

      summaryService.putSummaryWithDrawings = jasmine.createSpy('putSummaryWithDrawings');

      actions$.next(new SaveSummary());

      const result: any[] = [];
      subject.saveSummary$.subscribe((res) => result.push(res));
      expect(summaryService.putSummaryWithDrawings).toHaveBeenCalled();
    });

    it('should call putSummary with summary from state and return undefined when the service does not return values', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of([]);

      const summaryService = TestBed.inject(SummaryService);
      const subject = TestBed.inject(SummaryEffects);

      summaryService.putSummaryWithDrawings = jasmine.createSpy('putSummary').and.returnValue(of(undefined));

      actions$.next(new SaveSummary());

      const result: any[] = [];
      subject.saveSummary$.subscribe((res) => result.push(res));

      expect(summaryService.putSummaryWithDrawings).toHaveBeenCalled();
      expect(result.length).toEqual(1);
      expect(result[0]).toEqual(undefined);
    });

    it('should handle errors by returning a SummarySaveError action and notify the user', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of([]);

      const summaryService = TestBed.inject(SummaryService);
      const subject = TestBed.inject(SummaryEffects);
      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error').and.callFake(() => {});

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      summaryService.putSummaryWithDrawings = () => throwError('error loading priced items');

      actions$.next(new SaveSummary());

      expect(subject.saveSummary$).toBeObservable(hot('a', { a: new SummarySaveError('error loading priced items') }));

      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('saveSummaryAndRefresh$', () => {
    it('should call putSummaryWithDrawings with summary from state on SaveAndRefreshPage', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of([]);

      actions$.next(new SaveAndRefreshPage());

      const summaryService = TestBed.inject(SummaryService);
      const subject = TestBed.inject(SummaryEffects);

      summaryService.putSummaryWithDrawings = jasmine.createSpy('putSummaryWithDrawings');

      subject.saveSummaryAndRefresh$.subscribe();

      expect(summaryService.putSummaryWithDrawings).toHaveBeenCalled();
    });

    it('should handle errors by returning a SummarySaveError action and notify the user on SaveAndRefreshPage', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of([]);

      const summaryService = TestBed.inject(SummaryService);
      const subject = TestBed.inject(SummaryEffects);
      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error').and.callFake(() => {});

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      summaryService.putSummaryWithDrawings = () => throwError('error loading priced items');

      actions$.next(new SaveAndRefreshPage());

      expect(subject.saveSummaryAndRefresh$).toBeObservable(
        hot('a', { a: new SummarySaveError('error loading priced items') })
      );

      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('applyPricingUpdate$', () => {
    it('should dispatch ApplyPricingUpdateSuccess and LoadSummary actions after pricing update was successfull', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });

      const summaryService = TestBed.inject(SummaryService);
      summaryService.applyPricingUpdate = () => of(true);

      const subject = TestBed.inject(SummaryEffects);
      const emits = [];
      subject.applyPricingUpdate$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new ApplyPricingUpdate());

      // Assert
      expect(emits).toEqual([new ApplyPricingUpdateSuccess('estimate-id'), new LoadSummary()]);
    });

    it('should disptach an ApplyPricingUpdateError action', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });

      const logsFacade = TestBed.inject(LogsFacade);
      logsFacade.saveLog = jasmine.createSpy('saveLog');

      const summaryService = TestBed.inject(SummaryService);
      summaryService.applyPricingUpdate = () => throwError('error applying price update');

      const subject = TestBed.inject(SummaryEffects);
      actions$.next(new ApplyPricingUpdate());

      expect(subject.applyPricingUpdate$).toBeObservable(
        hot('a', { a: new ApplyPricingUpdateError('error applying price update') })
      );

      expect(logsFacade.saveLog).toHaveBeenCalled();
    });
  });

  describe('vendorQuoteRequest$', () => {
    it('should call postVendorQuote on RequestVendorQuote and return RequestVendorQuoteSent action when the service returns values', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of([]);

      actions$.next(new RequestVendorQuote(<any>{}));

      const summaryService = TestBed.inject(SummaryService);
      const subject = TestBed.inject(SummaryEffects);

      const requestQuoteSpy = spyOn(summaryService, 'postVendorQuote').and.returnValue(of(<any>{}));

      const result: any[] = [];
      subject.vendorQuoteRequest$.subscribe((res) => result.push(res));

      expect(result.length).toEqual(1);
      expect(result[0]).toEqual(new RequestVendorQuoteSent(<any>{}));
      expect(requestQuoteSpy).toHaveBeenCalled();
    });

    it('should call postVendorQuote on RequestVendorQuote and return undefined data when the service does not return values', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of([]);

      actions$.next(new RequestVendorQuote(<any>{}));

      const summaryService = TestBed.inject(SummaryService);
      const subject = TestBed.inject(SummaryEffects);

      const requestQuoteSpy = spyOn(summaryService, 'postVendorQuote').and.returnValue(of(undefined));

      const result: any[] = [];
      subject.vendorQuoteRequest$.subscribe((res) => result.push(res));

      expect(result.length).toEqual(1);
      expect(result[0]).toBeUndefined();
      expect(requestQuoteSpy).toHaveBeenCalled();
    });

    it('should handle errors by returning a RequestVendorQuoteError action and notify the user on RequestVendorQuote', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of([]);

      actions$.next(new RequestVendorQuote(<any>{}));

      const summaryService = TestBed.inject(SummaryService);
      const subject = TestBed.inject(SummaryEffects);

      spyOn(summaryService, 'postVendorQuote').and.returnValue(cold('#', {}, 'error!'));

      expect(subject.vendorQuoteRequest$).toBeObservable(hot('a', { a: new RequestVendorQuoteError('error!') }));
    });
  });

  describe('loadSummaryNotifications$', () => {
    it('should dispatch a SummaryNotificationLoaded action when summary notifications was successfully retrieved', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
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

    it('should dispatch a SummaryNotificationLoaded action and reset notification filter there is no missing labor notification', () => {
      const store = TestBed.inject(Store) as MockStore<{ [SUMMARY_FEATURE_KEY]: SummaryState }>;
      store.setState(<any>{
        [SUMMARY_FEATURE_KEY]: {
          ...initialState,
          filterMissingLaborItems: true,
        },
      });
      const estimateFacade = TestBed.inject(EstimatesFacade);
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
      expect(emits).toEqual([new SummaryNotificationLoaded(<any>summaryNotification), new SummaryFilterApplied()]);
    });

    it('should dispatch a SummaryNotificationLoaded action and reset notification filter there is no missing price notification', () => {
      const store = TestBed.inject(Store) as MockStore<{ [SUMMARY_FEATURE_KEY]: SummaryState }>;
      store.setState(<any>{
        [SUMMARY_FEATURE_KEY]: {
          ...initialState,
          filterMissingPriceItems: true,
        },
      });
      const estimateFacade = TestBed.inject(EstimatesFacade);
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
      expect(emits).toEqual([new SummaryNotificationLoaded(<any>summaryNotification), new SummaryFilterApplied()]);
    });

    it('should dispatch a SummaryNotificationLoaded action and not reset notification filter there is missing labor notification', () => {
      const store = TestBed.inject(Store) as MockStore<{ [SUMMARY_FEATURE_KEY]: SummaryState }>;
      store.setState(<any>{
        [SUMMARY_FEATURE_KEY]: {
          ...initialState,
          filterMissingLaborItems: true,
        },
      });
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });
      const summaryNotification: SummaryNotification = {
        missingLaborCount: 1,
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

    it('should dispatch a SummaryNotificationLoaded action and not reset notification filter there is missing price notification', () => {
      const store = TestBed.inject(Store) as MockStore<{ [SUMMARY_FEATURE_KEY]: SummaryState }>;
      store.setState(<any>{
        [SUMMARY_FEATURE_KEY]: {
          ...initialState,
          filterMissingPriceItems: true,
        },
      });
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ id: 'estimate-id' });
      const summaryNotification: SummaryNotification = {
        missingLaborCount: 1,
        missingNetPriceCount: 1,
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
      const estimateFacade = TestBed.inject(EstimatesFacade);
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
    it('should dispatch a ApplyPricingUpdateforEstimateLineItemsSuccess action when updated was successfully', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimateId$ = of('estimate-id');

      const summaryFacade = TestBed.inject(SummaryFacade);
      const update: EstimateLineItemPriceUpdate[] = [
        {
          itemId: '1',
          catalog: 'luckins',
          labor: 10,
          unitPrice: 20,
          priceLaborUnit: 1,
          priceLaborUnitDisplayValue: '1',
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
      expect(emits).toEqual([
        new ApplyPricingUpdateforEstimateLineItemsSuccess('estimate-id'),
        new LoadSummaryNotification(),
        new SummaryFilterApplied(),
      ]);
    });

    it('should catch error while pricing update for estimate line items', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimateId$ = of('estimate-id');

      const summaryFacade = TestBed.inject(SummaryFacade);
      const update: EstimateLineItemPriceUpdate[] = [
        {
          itemId: '1',
          catalog: 'luckins',
          labor: 10,
          unitPrice: 20,
          priceLaborUnit: 1,
          priceLaborUnitDisplayValue: '1',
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

  describe('applySummaryPricingUpdateItemsFilter$', () => {
    it('should dispatch a SummaryFilterApplied action when filter is changed', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimateId$ = of('estimate-id');

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.applySummaryPricingUpdateItemsFilter$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new FilterSummaryPricingUpdateItems(true));

      // Assert
      expect(emits).toEqual([new SummaryFilterApplied()]);
    });
  });

  describe('applySummaryMissingPriceFilter$', () => {
    it('should dispatch a SummaryFilterApplied action when filter is changed', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimateId$ = of('estimate-id');

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.applySummaryMissingPriceFilter$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new FilterSummaryMissingPriceItems(true));

      // Assert
      expect(emits).toEqual([new SummaryFilterApplied()]);
    });
  });

  describe('applySummaryMissingLaborFilter$', () => {
    it('should dispatch a SummaryFilterApplied action when filter is changed', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimateId$ = of('estimate-id');

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.applySummaryMissingLaborFilter$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new FilterSummaryMissingLaborItems(true));

      // Assert
      expect(emits).toEqual([new SummaryFilterApplied()]);
    });
  });

  describe('summaryFilterApplied$', () => {
    it('should apply the summary filter once it has been changed', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimateId$ = of('estimate-id');

      const estLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      const applySummaryItemsFilterSpy = spyOn(estLineItemSummaryService, 'applySummaryItemsFilter');

      const subject = TestBed.inject(SummaryEffects);
      subject.summaryFilterApplied$.subscribe();

      // Act
      actions$.next(new SummaryFilterApplied());

      // Assert
      expect(applySummaryItemsFilterSpy).toHaveBeenCalled();
    });
  });
});
