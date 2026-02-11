import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';
import { SummaryFacade } from './summary.facade';
import {
  LoadContacts,
  LoadSummaryNotification,
  PriceUpdateEstimateLineItemsLoaded,
  CheckingPriceUpdateForEstimateLineItems,
  FilterSummaryPricingUpdateItems,
  FilterSummaryMissingPriceItems,
  FilterSummaryMissingLaborItems,
  ClearNotificationsFilter,
  CreateAndSendQuote,
} from './summary.actions';

describe('SummaryFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    jest.clearAllMocks();
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [
        SummaryFacade,
        provideMockStore({
          initialState: {
            summary: {
              summaryGridLoaded: true,
            },
          },
        }),
        provideMockActions(() => actions$),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('loadContacts should dispatch a summary LoadContacts action', () => {
    const store = TestBed.inject(MockStore);
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const subject = TestBed.inject(SummaryFacade);

    subject.loadContacts();

    expect(dispatchSpy).toHaveBeenCalledWith(new LoadContacts());
  });

  it('loadSummary should dispatch a loadSummaryNotifications & LoadSummaryNotification actions', () => {
    const store = TestBed.inject(MockStore);
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const subject = TestBed.inject(SummaryFacade);

    subject.loadSummaryNotifications();

    expect(dispatchSpy).toHaveBeenCalledWith(new LoadSummaryNotification());
  });

  describe('checkingPriceUpdateForEstimateLineItems', () => {
    it('should dispatch an action on checking price update for estimate line items', () => {
      const store = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SummaryFacade);

      subject.checkingPriceUpdateForEstimateLineItems();

      expect(dispatchSpy).toHaveBeenCalledWith(new CheckingPriceUpdateForEstimateLineItems());
    });
  });

  describe('PriceUpdateEstimateLineItemsLoaded', () => {
    it('should dispatch an action on updated price estimate line items', () => {
      const store = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SummaryFacade);

      subject.priceUpdateEstimateLineItemsLoaded([
        {
          itemId: '1',
          catalog: 'luckins',
          labor: 10,
          unitPrice: 20,
          sizeString: '1',
        },
      ]);

      expect(dispatchSpy).toHaveBeenCalledWith(
        new PriceUpdateEstimateLineItemsLoaded([
          {
            itemId: '1',
            catalog: 'luckins',
            labor: 10,
            unitPrice: 20,
            sizeString: '1',
          },
        ])
      );
    });
  });

  it('filterSummaryPricingUpdateItems should dispatch a summary FilterSummaryPricingUpdateItems action', () => {
    const store = TestBed.inject(MockStore);
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const subject = TestBed.inject(SummaryFacade);

    subject.filterSummaryPricingUpdateItems(true);

    expect(dispatchSpy).toHaveBeenCalledWith(new FilterSummaryPricingUpdateItems(true));
  });

  it('filterSummaryMissingPriceItems should dispatch a summary FilterSummaryMissingPriceItems action', () => {
    const store = TestBed.inject(MockStore);
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const subject = TestBed.inject(SummaryFacade);

    subject.filterSummaryMissingPriceItems(true);

    expect(dispatchSpy).toHaveBeenCalledWith(new FilterSummaryMissingPriceItems(true));
  });

  it('filterSummaryMissingLaborItems should dispatch a summary FilterSummaryMissingLaborItems action', () => {
    const store = TestBed.inject(MockStore);
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const subject = TestBed.inject(SummaryFacade);

    subject.filterSummaryMissingLaborItems(true);

    expect(dispatchSpy).toHaveBeenCalledWith(new FilterSummaryMissingLaborItems(true));
  });

  it('summaryGridLoaded$ should provide the loaded state of the summary grid from state', () => {
    const subject = TestBed.inject(SummaryFacade);
    let gridLoaded;
    subject.summaryGridLoaded$.subscribe((result) => (gridLoaded = result));

    expect(gridLoaded).toBeDefined();
  });

  it('clearNotificationsFilter should dispatch a summary ClearNotificationsFilter action', () => {
    const store = TestBed.inject(MockStore);
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const subject = TestBed.inject(SummaryFacade);

    subject.clearNotificationsFilter();

    expect(dispatchSpy).toHaveBeenCalledWith(new ClearNotificationsFilter());
  });

  describe('createAndSendQuote', () => {
    it('should dispatch CreateAndSendQuote action with itemIds and sendQuoteModel', () => {
      const store = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SummaryFacade);
      const itemIds = ['item1', 'item2', 'item3'];
      const sendQuoteModel = {
        email: 'test@example.com',
        subject: 'Quote Request',
        message: 'Please review the quote',
      };

      subject.createAndSendQuote(itemIds, sendQuoteModel);

      expect(dispatchSpy).toHaveBeenCalledWith(new CreateAndSendQuote({ itemIds, sendQuoteModel }));
    });
  });
});
