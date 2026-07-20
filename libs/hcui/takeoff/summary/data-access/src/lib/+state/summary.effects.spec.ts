import { TestBed } from '@angular/core/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { signal } from '@angular/core';
import { SummaryEffects } from './summary.effects';
import {
  LoadSummaryNotification,
  SummaryNotificationLoaded,
  SummaryNotificationError,
  AlternateItemSelected,
  GetReplacedItemDetailSuccess,
  GetReplacedItemDetailError,
  CreateAndSendQuote,
  CreateAndSendQuoteSuccess,
  CreateAndSendQuoteError,
} from './summary.actions';

// !! Dev Note: Dependencies on other data-access libs should be avoided where possible as this usually points to an unwanted coupling.
// In this instance the summary API currently has hard depedencies on the estimate and drawing models and cannot be avoided.
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimateLineItemSummaryService } from '../services/estimate-line-item-summary.service';
import { SummaryNotification } from '../models/summary-notification-model';
import { SummaryFacade } from './summary.facade';
import { ReplacedItemDetail } from '../models/replaced-item-detail.model';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { summaryQuery } from './summary.selectors';

describe('SummaryEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    jest.resetAllMocks();
    actions$ = new ReplaySubject(1);

    const estimateLineItemSummaryService = MockService(EstimateLineItemSummaryService, {
      getNotifications() {
        return of();
      },
      getEstimateLineItemsForPriceUpdate() {
        return of([]);
      },
      getReplacedItemDetail() {
        return EMPTY;
      },
      createAndSendQuote() {
        return of('quote-123');
      },
    });

    const estimatesFacade = {
      selectedEstimate$: EMPTY,
      selectedEstimateId$: EMPTY,
    };

    const summaryFacade = MockService(SummaryFacade, {
      priceUpdateEstimateLineItems$: EMPTY,
    });

    const customerApi = {
      customer: signal({ accountName: 'Test Customer' }),
    };

    const estimatesApi = {
      selectedEstimate$: EMPTY,
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SummaryEffects,
        provideMockActions(() => actions$),
        provideMockStore({}),
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        { provide: SummaryFacade, useFactory: () => summaryFacade },
        { provide: EstimateLineItemSummaryService, useFactory: () => estimateLineItemSummaryService },
        { provide: CustomerApi, useFactory: () => customerApi },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
      ],
    });
  });

  afterEach(() => {
    jest.resetAllMocks();
    TestBed.inject(MockStore).resetSelectors();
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

      jest.spyOn(estLineItemSummaryService, 'getNotifications').mockReturnValue(of(summaryNotification));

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
      jest.spyOn(estLineItemSummaryService, 'getNotifications').mockImplementation((arg) => {
        if (arg === 'estimate-id') {
          return throwError('error');
        }
      });

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.loadSummaryNotifications$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new LoadSummaryNotification());

      // Assert
      expect(emits).toEqual([new SummaryNotificationError('error')]);
    });
  });

  describe('getReplacedItemDetail$', () => {
    it('should dispatch a GetReplacedItemDetailSuccess action when replaced item detail got success on alternate item selected', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimate$ = of({
        id: 'estimate-id',
      } as any);
      const replacedId = '1';
      const replacedItemDetail = {} as ReplacedItemDetail;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(summaryQuery.getReplacedItemDetails, []);
      const lineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      jest
        .spyOn(lineItemSummaryService, 'getReplacedItemDetail')
        .mockImplementation((estimateId: string, replacedId: string) => {
          if (estimateId === 'estimate-id' && replacedId === '1') {
            return of(replacedItemDetail);
          }
        });

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.getReplacedItemDetail$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new AlternateItemSelected(replacedId));

      // Assert
      expect(emits[0]).toEqual(new GetReplacedItemDetailSuccess(replacedItemDetail, true));
    });

    it('should dispatch a GetReplacedItemDetailSuccess action when previous selected alternate item is selected', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimate$ = of({
        id: 'estimate-id',
      } as any);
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
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimate$ = of({
        id: 'estimate-id',
      } as any);
      const replacedId = '1';
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(summaryQuery.getReplacedItemDetails, []);
      const lineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      jest
        .spyOn(lineItemSummaryService, 'getReplacedItemDetail')
        .mockImplementation((estimateId: string, replacedId: string) => {
          if (estimateId === 'estimate-id' && replacedId === '1') {
            return throwError('error');
          }
        });

      const subject = TestBed.inject(SummaryEffects);

      const emits = [];
      subject.getReplacedItemDetail$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(new AlternateItemSelected(replacedId));

      // Assert
      expect(emits[0]).toEqual(new GetReplacedItemDetailError());
    });
  });

  describe('createAndSendQuote$', () => {
    it('should dispatch a CreateAndSendQuoteSuccess action when quote is successfully created and sent', (done) => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimate$ = of({
        id: 'estimate-123',
        name: 'Test Estimate',
        estimateid: 'EST-001',
      } as any);

      const lineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      const quoteId = 'quote-456';
      jest.spyOn(lineItemSummaryService, 'createAndSendQuote').mockReturnValue(of(quoteId));

      const subject = TestBed.inject(SummaryEffects);

      const itemIds = ['item1', 'item2', 'item3'];
      const sendQuoteModel = {
        attachments: [],
        fromAddress: 'sender@example.com',
        fromName: 'John Doe',
        htmlContent: '<p>Quote details</p>',
        subject: 'Quote Request',
        vendors: [
          { vendorName: 'Vendor A', vendorEmail: 'vendorA@example.com' },
          { vendorName: 'Vendor B', vendorEmail: 'vendorB@example.com' },
        ],
      };

      // Act & Assert
      subject.createAndSendQuote$.subscribe((result) => {
        expect(result).toEqual(new CreateAndSendQuoteSuccess(quoteId));
        expect(lineItemSummaryService.createAndSendQuote).toHaveBeenCalledWith({
          attachments: [],
          customerName: 'Test Customer',
          isSplitPriceLabourUnitEnabled: true,
          estimateId: 'estimate-123',
          estimateLineItemIds: itemIds,
          estimateName: 'Test Estimate',
          estimateNumber: 'EST-001',
          fromAddress: 'sender@example.com',
          fromName: 'John Doe',
          htmlContent: '<p>Quote details</p>',
          quoteName: 'Quote Request',
          suppliers: [
            { supplierName: 'Vendor A', supplierEmail: 'vendorA@example.com' },
            { supplierName: 'Vendor B', supplierEmail: 'vendorB@example.com' },
          ],
        });
        done();
      });

      actions$.next(new CreateAndSendQuote({ itemIds, sendQuoteModel }));
    });

    it('should dispatch a CreateAndSendQuoteError action when quote creation fails', (done) => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimate$ = of({
        id: 'estimate-123',
        name: 'Test Estimate',
        estimateid: 'EST-001',
      } as any);

      const lineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
      const error = { message: 'Failed to create quote' };
      jest.spyOn(lineItemSummaryService, 'createAndSendQuote').mockReturnValue(throwError(error));

      const subject = TestBed.inject(SummaryEffects);

      const itemIds = ['item1'];
      const sendQuoteModel = {
        attachments: [],
        fromAddress: 'sender@example.com',
        fromName: 'John Doe',
        htmlContent: '<p>Quote</p>',
        subject: 'Quote',
        vendors: [{ vendorName: 'Vendor', vendorEmail: 'vendor@example.com' }],
      };

      // Act & Assert
      subject.createAndSendQuote$.subscribe((result) => {
        expect(result).toEqual(new CreateAndSendQuoteError(error));
        done();
      });

      actions$.next(new CreateAndSendQuote({ itemIds, sendQuoteModel }));
    });
  });
});
