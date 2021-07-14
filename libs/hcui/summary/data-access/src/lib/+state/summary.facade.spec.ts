import { select, Store } from '@ngrx/store';
import { SummaryFacade } from './summary.facade';
import { SummaryState, SUMMARY_FEATURE_KEY } from './summary.reducer';
import { summaryQuery } from './summary.selectors';
import {
  LoadSummary,
  UpdatePricedItemDiscountMultiplier,
  UpdatePricedItemNetPrice,
  UpdatePricedItemLaborHours,
  UpdateSelectedPricedItems,
  BulkUpdatePricedItemDiscountMultiplier,
  SaveSummary,
  ApplyPricingUpdate,
  UpdatePricedItemVendor,
  SaveAndRefreshPage,
  RequestVendorQuote,
  LoadContacts,
  LoadSummaryNotification,
  PriceUpdateEstimateLineItemsLoaded,
  CheckingPriceUpdateForEstimateLineItems,
  ApplyPricingUpdateforEstimateLineItems,
  FilterSummaryPricingUpdateItems,
  FilterSummaryMissingPriceItems,
  FilterSummaryMissingLaborItems,
  ClearNotificationsFilter,
} from './summary.actions';
import { of, EMPTY } from 'rxjs';

describe('SummaryFacade', () => {
  let storeStub: Store<SummaryState>;

  beforeEach(() => {
    storeStub = <any>{
      select(selector: any) {
        return EMPTY;
      },
      dispatch(action: any) {},
    };
  });

  it('loadSummary should dispatch a LoadSummary action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch');

    const subject = new SummaryFacade(<any>storeStub);

    subject.loadSummary();

    expect(dispatchSpy.calls.first().args[0]).toEqual(new LoadSummary());
  });

  it('saveSummary should dispatch a SaveSummary action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch');

    const subject = new SummaryFacade(<any>storeStub);

    subject.saveSummary();

    expect(dispatchSpy).toHaveBeenCalledWith(new SaveSummary());
  });

  it('pricedItems$ should return the priced items from the store', (done) => {
    const pricedItems = ['priced item 1', 'priced item 2'];

    spyOn(storeStub, 'select').and.callFake((getPricedItems) => {
      if (getPricedItems === summaryQuery.getPricedItems) {
        return of(pricedItems);
      }
    });

    const subject = new SummaryFacade(<any>storeStub);

    subject.pricedItems$.subscribe((data) => {
      expect(data).toEqual(<any>pricedItems);
      done();
    });
  });

  it('selectedPricedItems$ should return the ids of priced items which are currently selected from the store', (done) => {
    const selectedItems = ['priced item 1', 'priced item 2'];

    spyOn(storeStub, 'select').and.callFake((selector) => {
      if (selector === summaryQuery.getSelectedPricedItemIds) {
        return of(selectedItems);
      }
    });

    const subject = new SummaryFacade(<any>storeStub);

    subject.selectedPricedItemIds$.subscribe((data) => {
      expect(data).toEqual(<any>selectedItems);
      done();
    });
  });

  it('summaryLoaded$ should return the value of summaryLoaded from the store', (done) => {
    const summarySpy = spyOn(summaryQuery, 'getSummaryLoaded').and.callThrough();

    spyOn(storeStub, 'select').and.callFake((selector) => {
      return of(
        selector({
          [SUMMARY_FEATURE_KEY]: {
            summary: {
              pricedItems: [],
            },
            summaryLoaded: true,
          },
        })
      );
    });

    const subject = new SummaryFacade(<any>storeStub);

    subject.summaryLoaded$.subscribe((data) => {
      expect(data).toEqual(true);
      expect(summarySpy).toHaveBeenCalled();
      done();
    });
  });

  it('summary$ should return the value of summary from the store', (done) => {
    const summarySpy = spyOn(summaryQuery, 'getSummary').and.callThrough();

    spyOn(storeStub, 'select').and.callFake((selector) => {
      return of(
        selector({
          [SUMMARY_FEATURE_KEY]: {
            summary: {
              id: 'summary-id',
              pricedItems: [],
            },
            summaryLoaded: true,
          },
        })
      );
    });

    const subject = new SummaryFacade(<any>storeStub);

    subject.summary$.subscribe((data) => {
      expect(data).toEqual(<any>{ id: 'summary-id', pricedItems: [] });
      expect(summarySpy).toHaveBeenCalled();
      done();
    });
  });

  it('updatePricedItemDiscountMultiplier should dispatch an UpdatePricedItemDiscountMultiplier action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

    const subject = new SummaryFacade(<any>storeStub);

    subject.updatePricedItemDiscountMultiplier(['id'], 0.8);

    expect(dispatchSpy).toHaveBeenCalledWith(
      new UpdatePricedItemDiscountMultiplier({ ids: ['id'], discountMultiplier: 0.8 })
    );
  });

  it('bulkUpdatePricedItemDiscountMultiplier should dispatch a BulkUpdatePricedItemDiscountMultiplier action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

    const subject = new SummaryFacade(<any>storeStub);

    subject.bulkUpdatePricedItemDiscountMultiplier(0.8);

    expect(dispatchSpy).toHaveBeenCalledWith(new BulkUpdatePricedItemDiscountMultiplier({ discountMultiplier: 0.8 }));
  });

  it('updatePricedItemNetPrice should dispatch an UpdatePricedItemNetPrice action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

    const subject = new SummaryFacade(<any>storeStub);

    subject.updatePricedItemNetPrice(['id'], 10);

    expect(dispatchSpy).toHaveBeenCalledWith(new UpdatePricedItemNetPrice({ ids: ['id'], netPrice: 10 }));
  });

  it('updatePricedItemLaborHours should dispatch an UpdatePricedItemLaborHours action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

    const subject = new SummaryFacade(<any>storeStub);

    subject.updatePricedItemLaborHours(['id'], 5);

    expect(dispatchSpy).toHaveBeenCalledWith(new UpdatePricedItemLaborHours({ ids: ['id'], laborHours: 5 }));
  });

  it('updateSelectedPricedItems should dispatch an UpdateSelectedPricedItems action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

    const subject = new SummaryFacade(<any>storeStub);

    subject.updateSelectedPricedItems(['id 1', 'id 2', 'id 3']);

    expect(dispatchSpy).toHaveBeenCalledWith(new UpdateSelectedPricedItems({ ids: ['id 1', 'id 2', 'id 3'] }));
  });

  it('applyPricingUpdate should dispatch an ApplyPricingUpdate action', () => {
    const store = <any>{
      select() {
        return EMPTY;
      },
    };

    store.dispatch = jasmine.createSpy('dispatch');

    const subject = new SummaryFacade(<any>store);
    subject.applyPricingUpdate();

    expect(store.dispatch).toHaveBeenCalledWith(new ApplyPricingUpdate());
  });

  it('updatePricedItemVendor should dispatch an UpdatePricedItemVendor action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

    const subject = new SummaryFacade(<any>storeStub);

    subject.updatePricedItemVendor(['id'], 'Sears');

    expect(dispatchSpy).toHaveBeenCalledWith(new UpdatePricedItemVendor({ ids: ['id'], vendor: 'Sears' }));
  });

  it('saveAndRefreshPage should dispatch a SaveAndRefreshPage action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

    const subject = new SummaryFacade(<any>storeStub);

    subject.saveAndRefreshPage();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new SaveAndRefreshPage());
  });

  it('sendQuoteRequest should dispatch an RequestVendorQuote action', () => {
    const store = <any>{
      select() {
        return EMPTY;
      },
    };

    store.dispatch = jasmine.createSpy('dispatch');

    const subject = new SummaryFacade(<any>store);
    subject.sendQuoteRequest(<any>{});

    expect(store.dispatch).toHaveBeenCalledWith(new RequestVendorQuote(<any>{}));
  });

  it('loadContacts should dispatch a summary LoadContacts action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

    const subject = new SummaryFacade(<any>storeStub);

    subject.loadContacts();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new LoadContacts());
  });

  it('loadSummary should dispatch a loadSummaryNotifications & LoadSummaryNotification actions', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch');

    const subject = new SummaryFacade(<any>storeStub);

    subject.loadSummaryNotifications();

    expect(dispatchSpy).toHaveBeenCalledWith(new LoadSummaryNotification());
  });

  describe('checkingPriceUpdateForEstimateLineItems', () => {
    it('should dispatch an action on checking price update for estimate line items', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      const subject = new SummaryFacade(<any>storeStub);

      subject.checkingPriceUpdateForEstimateLineItems();

      expect(dispatchSpy).toHaveBeenCalledWith(new CheckingPriceUpdateForEstimateLineItems());
    });
  });

  describe('PriceUpdateEstimateLineItemsLoaded', () => {
    it('should dispatch an action on updated price estimate line items', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      const subject = new SummaryFacade(<any>storeStub);

      subject.priceUpdateEstimateLineItemsLoaded([
        {
          itemId: '1',
          catalog: 'luckins',
          labor: 10,
          unitPrice: 20,
          priceLaborUnit: 1,
          priceLaborUnitDisplayValue: '1',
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
            priceLaborUnit: 1,
            priceLaborUnitDisplayValue: '1',
            sizeString: '1',
          },
        ])
      );
    });
  });

  it('applyEstimateLineItemsPricingUpdate should dispatch a summary ApplyPricingUpdateforEstimateLineItems action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
    const subject = new SummaryFacade(<any>storeStub);

    subject.applyEstimateLineItemsPricingUpdate();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new ApplyPricingUpdateforEstimateLineItems());
  });

  it('filterSummaryPricingUpdateItems should dispatch a summary FilterSummaryPricingUpdateItems action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
    const subject = new SummaryFacade(<any>storeStub);

    subject.filterSummaryPricingUpdateItems(true);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new FilterSummaryPricingUpdateItems(true));
  });

  it('filterSummaryMissingPriceItems should dispatch a summary FilterSummaryMissingPriceItems action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
    const subject = new SummaryFacade(<any>storeStub);

    subject.filterSummaryMissingPriceItems(true);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new FilterSummaryMissingPriceItems(true));
  });

  it('filterSummaryMissingLaborItems should dispatch a summary FilterSummaryMissingLaborItems action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
    const subject = new SummaryFacade(<any>storeStub);

    subject.filterSummaryMissingLaborItems(true);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new FilterSummaryMissingLaborItems(true));
  });

  it('summaryGridLoaded$ should provide the loaded state of the summary grid from state', () => {
    spyOn(storeStub, 'select').and.callFake((selector) => of(true));
    const subject = new SummaryFacade(<any>storeStub);
    let gridLoaded;
    subject.summaryGridLoaded$.subscribe((result) => (gridLoaded = result));

    expect(gridLoaded).toBeTruthy();
  });

  it('clearNotificationsFilter should dispatch a summary ClearNotificationsFilter action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
    const subject = new SummaryFacade(<any>storeStub);

    subject.clearNotificationsFilter();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new ClearNotificationsFilter());
  });
});
