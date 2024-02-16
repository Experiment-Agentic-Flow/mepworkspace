import { Store } from '@ngrx/store';
import { SummaryFacade } from './summary.facade';
import { SummaryState } from './summary.reducer';
import {
  LoadContacts,
  LoadSummaryNotification,
  PriceUpdateEstimateLineItemsLoaded,
  CheckingPriceUpdateForEstimateLineItems,
  ApplyPricingUpdateforEstimateLineItems,
  FilterSummaryPricingUpdateItems,
  FilterSummaryMissingPriceItems,
  FilterSummaryMissingLaborItems,
  ClearNotificationsFilter,
  ManufacturerPricingUpdate,
  SummaryLoaded,
  SummaryUnloaded,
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

  it('summaryLoaded should dispatch a summaryLoaded action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

    const subject = new SummaryFacade(<any>storeStub);

    subject.summaryLoaded('manufacturerPriceUpdateId');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new SummaryLoaded('manufacturerPriceUpdateId'));
  });

  it('summaryUnloaded should dispatch a summaryUnloaded action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

    const subject = new SummaryFacade(<any>storeStub);

    subject.summaryUnloaded('manufacturerPriceUpdateId');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new SummaryUnloaded('manufacturerPriceUpdateId'));
  });

  [true, false].forEach((acceptMockPriceUpdates) => {
    it('manufacturerPricingUpdate should dispatch a summary ManufacturerPricingUpdate action', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

      const subject = new SummaryFacade(<any>storeStub);

      subject.manufacturerPricingUpdate('groupId', 'estimateId', acceptMockPriceUpdates);
      const action = dispatchSpy.calls.first().args[0];

      expect(action).toEqual(new ManufacturerPricingUpdate('groupId', 'estimateId', acceptMockPriceUpdates));
    });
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
