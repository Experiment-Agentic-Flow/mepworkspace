import { Store } from '@ngrx/store';
import { SummaryFacade, ngrxSignalr } from './summary.facade';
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
  StartPricingUpdate,
} from './summary.actions';
import { of, EMPTY } from 'rxjs';
import { SummaryDataAccessConfig } from '../config/summary.config';

describe('SummaryFacade', () => {
  let storeStub: Store<SummaryState>;
  const configStub = {
    contentProcurementManagerURI: '',
    pricingUpdateHubConfig: { hubName: 'test_url', url: 'pricingUpdateTest' },
  } as SummaryDataAccessConfig;

  beforeEach(() => {
    storeStub = <any>{
      select(selector: any) {
        return EMPTY;
      },
      dispatch(action: any) {},
    };
  });

  it('createPricingUpdateHubConnection should dispatch a createSignalRHub action', () => {
    spyOn(ngrxSignalr, 'createSignalRHub').and.callThrough();

    const dispatchSpy = spyOn(storeStub, 'dispatch');
    const subject = new SummaryFacade(configStub, <any>storeStub);

    const userId = 'userId';
    subject.createPricingUpdateHubConnection(userId);

    const expectedHubConnection = {
      url: `${configStub.pricingUpdateHubConfig.url}?groupId=${userId}`,
      hubName: configStub.pricingUpdateHubConfig.hubName,
      automaticReconnect: true
    };
    expect(dispatchSpy).toHaveBeenCalledWith(ngrxSignalr.createSignalRHub(expectedHubConnection));
  });

  it('disconnectPricingUpdateHub should dispatch a stopSignalRHub action', () => {
    spyOn(ngrxSignalr, 'stopSignalRHub').and.callThrough();

    const dispatchSpy = spyOn(storeStub, 'dispatch');
    const subject = new SummaryFacade(configStub, <any>storeStub);

    const userId = 'userId';
    subject.disconnectPricingUpdateHub(userId);

    const expectedHubConnection = {
      url: `${configStub.pricingUpdateHubConfig.url}?groupId=${userId}`,
      hubName: configStub.pricingUpdateHubConfig.hubName,
    };
    expect(dispatchSpy).toHaveBeenCalledWith(ngrxSignalr.stopSignalRHub(expectedHubConnection));
  });

  it('startUpdatePricing should dispatch a summary StartUpdatePricing action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

    const subject = new SummaryFacade(configStub, <any>storeStub);

    const manufacturerUpdateModel = {groupId: 'groupId', estimateId: 'estimateId'};
    subject.startPricingUpdate(manufacturerUpdateModel);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new StartPricingUpdate(manufacturerUpdateModel));
  });

  it('loadContacts should dispatch a summary LoadContacts action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

    const subject = new SummaryFacade(configStub, <any>storeStub);

    subject.loadContacts();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new LoadContacts());
  });

  it('loadSummary should dispatch a loadSummaryNotifications & LoadSummaryNotification actions', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch');

    const subject = new SummaryFacade(configStub, <any>storeStub);

    subject.loadSummaryNotifications();

    expect(dispatchSpy).toHaveBeenCalledWith(new LoadSummaryNotification());
  });

  describe('checkingPriceUpdateForEstimateLineItems', () => {
    it('should dispatch an action on checking price update for estimate line items', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      const subject = new SummaryFacade(configStub, <any>storeStub);

      subject.checkingPriceUpdateForEstimateLineItems();

      expect(dispatchSpy).toHaveBeenCalledWith(new CheckingPriceUpdateForEstimateLineItems());
    });
  });

  describe('PriceUpdateEstimateLineItemsLoaded', () => {
    it('should dispatch an action on updated price estimate line items', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      const subject = new SummaryFacade(configStub, <any>storeStub);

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
    const subject = new SummaryFacade(configStub, <any>storeStub);

    subject.applyEstimateLineItemsPricingUpdate();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new ApplyPricingUpdateforEstimateLineItems());
  });

  it('filterSummaryPricingUpdateItems should dispatch a summary FilterSummaryPricingUpdateItems action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
    const subject = new SummaryFacade(configStub, <any>storeStub);

    subject.filterSummaryPricingUpdateItems(true);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new FilterSummaryPricingUpdateItems(true));
  });

  it('filterSummaryMissingPriceItems should dispatch a summary FilterSummaryMissingPriceItems action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
    const subject = new SummaryFacade(configStub, <any>storeStub);

    subject.filterSummaryMissingPriceItems(true);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new FilterSummaryMissingPriceItems(true));
  });

  it('filterSummaryMissingLaborItems should dispatch a summary FilterSummaryMissingLaborItems action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
    const subject = new SummaryFacade(configStub, <any>storeStub);

    subject.filterSummaryMissingLaborItems(true);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new FilterSummaryMissingLaborItems(true));
  });

  it('summaryGridLoaded$ should provide the loaded state of the summary grid from state', () => {
    spyOn(storeStub, 'select').and.callFake((selector) => of(true));
    const subject = new SummaryFacade(configStub, <any>storeStub);
    let gridLoaded;
    subject.summaryGridLoaded$.subscribe((result) => (gridLoaded = result));

    expect(gridLoaded).toBeTruthy();
  });

  it('clearNotificationsFilter should dispatch a summary ClearNotificationsFilter action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
    const subject = new SummaryFacade(configStub, <any>storeStub);

    subject.clearNotificationsFilter();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(new ClearNotificationsFilter());
  });
});
