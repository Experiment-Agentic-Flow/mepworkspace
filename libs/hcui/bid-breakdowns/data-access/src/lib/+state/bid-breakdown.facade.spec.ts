import { TestBed } from '@angular/core/testing';
import { BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { BidBreakdownFacade } from './bid-breakdown.facade';
import { initialBidBreakdownState } from './bid-breakdown.reducer';
import { bidBreakdownQuery } from './bid-breakdown.selectors';

describe('BidBreakdownFacade', () => {
  let facade: BidBreakdownFacade;
  let store: MockStore;

  const mockBidBreakdowns: BidBreakdownDefinition[] = [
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
            bidBreakdown: initialBidBreakdownState,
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
      store.overrideSelector(bidBreakdownQuery.getBidBreakdownDefinitions, mockBidBreakdowns);
      store.refreshState();

      expect(facade.bidBreakdownDefinitions()).toEqual(mockBidBreakdowns);
    });

    it('should get currently selected bid breakdown item', () => {
      const selectedItem: BidBreakdownDefinition = {
        name: 'Unit',
        unallocatedCost: 56757,
        groupedBy: 'Unit',
        roundTotal: 1000,
        autoAllocationMethod: 'Labour',
      };
      store.overrideSelector(bidBreakdownQuery.getSelectedBidBreakdownDefinition, selectedItem);
      store.refreshState();

      expect(facade.selectedBidBreakdownDefinition()).toEqual(selectedItem);
    });

    it('should return null when no item is selected', () => {
      store.overrideSelector(bidBreakdownQuery.getSelectedBidBreakdownDefinition, null);
      store.refreshState();

      expect(facade.selectedBidBreakdownDefinition()).toBeNull();
    });

    it('should dispatch selectedBidBreakdownDefinition action with the provided item', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const bidBreakdownDefinition: BidBreakdownDefinition = {
        name: 'System',
        unallocatedCost: 9999,
        groupedBy: 'System',
        roundTotal: 10,
        autoAllocationMethod: 'Material',
      };

      facade.selectBidBreakdownDefinition(bidBreakdownDefinition);

      expect(dispatchSpy).toHaveBeenCalledWith(
        BidBreakdownActions.selectBidBreakdownDefinition({ bidBreakdownDefinition })
      );
    });
  });

  describe('clearSelectedBidBreakdownDefinition', () => {
    it('should dispatch clearSelectedBidBreakdownDefinition action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.clearSelectedBidBreakdownDefinition();

      expect(dispatchSpy).toHaveBeenCalledWith(BidBreakdownActions.clearSelectedBidBreakdownDefinition());
    });
  });
});
