import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { BidBreakdownFacade } from './bid-breakdown.facade';
import { bidBreakdownQuery } from './bid-breakdown.selectors';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { BidBreakdownItem } from '@hcworkspace/hcui/bid-breakdowns/model';

describe('BidBreakdownFacade', () => {
  let facade: BidBreakdownFacade;
  let store: MockStore;

  const mockBidBreakdowns: BidBreakdownItem[] = [
    {
      name: 'System',
      unallocatedCost: 9999,
      groupedBy: 'System',
      roundTotal: 10,
      autoAllocationMethod: 'Material',
    },
    {
      name: 'Unit',
      unallocatedCost: 56757,
      groupedBy: 'Unit',
      roundTotal: 1000,
      autoAllocationMethod: 'Labour',
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        BidBreakdownFacade,
        provideMockStore({
          initialState: {
            bidBreakdown: {
              bidBreakdowns: [],
              loaded: false,
              error: null,
              isBusy: false,
            },
          },
        }),
      ],
    });

    facade = TestBed.inject(BidBreakdownFacade);
    store = TestBed.inject(MockStore);
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  describe('loadBidBreakdowns', () => {
    it('should dispatch loadBidBreakdowns action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.loadBidBreakdowns();

      expect(dispatchSpy).toHaveBeenCalledWith(BidBreakdownActions.loadBidBreakdowns());
    });
  });

  describe('selectors', () => {
    it('should select loaded state', () => {
      store.overrideSelector(bidBreakdownQuery.getLoaded, true);
      store.refreshState();

      expect(facade.loaded()).toBe(true);
    });

    it('should select bid breakdowns', () => {
      store.overrideSelector(bidBreakdownQuery.getBidBreakdowns, mockBidBreakdowns);
      store.refreshState();

      expect(facade.bidBreakdowns()).toEqual(mockBidBreakdowns);
    });

    it('should select error state', () => {
      const error = { message: 'Test error' };
      store.overrideSelector(bidBreakdownQuery.getError, error);
      store.refreshState();

      expect(facade.error()).toEqual(error);
    });

    it('should select the currently selected bid breakdown item', () => {
      const selectedItem: BidBreakdownItem = {
        name: 'Unit',
        unallocatedCost: 56757,
        groupedBy: 'Unit',
        roundTotal: 1000,
        autoAllocationMethod: 'Labour',
      };
      store.overrideSelector(bidBreakdownQuery.getSelectedBidBreakdownItem, selectedItem);
      store.refreshState();

      expect(facade.selectedBidBreakdown()).toEqual(selectedItem);
    });

    it('should return null when no item is selected', () => {
      store.overrideSelector(bidBreakdownQuery.getSelectedBidBreakdownItem, null);
      store.refreshState();

      expect(facade.selectedBidBreakdown()).toBeNull();
    });
  });
  describe('selectedBidBreakdownItem', () => {
    it('should dispatch selectedBidBreakdownItem action with the provided item', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const bidBreakdownItem: BidBreakdownItem = {
        name: 'System',
        unallocatedCost: 9999,
        groupedBy: 'System',
        roundTotal: 10,
        autoAllocationMethod: 'Material',
      };

      facade.selectedBidBreakdownItem(bidBreakdownItem);

      expect(dispatchSpy).toHaveBeenCalledWith(
        BidBreakdownActions.selectedBidBreakdownItem({ bidBreakdownItem })
      );
    });
  });
});
