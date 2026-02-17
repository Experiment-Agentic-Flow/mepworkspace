import { TestBed } from '@angular/core/testing';
import { BidBreakdownItem } from '@hcworkspace/hcui/bid-breakdowns/model';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { BidBreakdownFacade } from './bid-breakdown.facade';
import { initialBidBreakdownState } from './bid-breakdown.reducer';
import { bidBreakdownQuery } from './bid-breakdown.selectors';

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
  });
});
