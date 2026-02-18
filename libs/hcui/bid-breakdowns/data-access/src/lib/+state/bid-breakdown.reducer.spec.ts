import { BidBreakdownItem } from '@hcworkspace/hcui/bid-breakdowns/model';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { bidBreakdownReducer, BidBreakdownState, initialBidBreakdownState } from './bid-breakdown.reducer';

describe('BidBreakdown Reducer', () => {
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

  describe('loadBidBreakdowns action', () => {
    it('should set loaded to false', () => {
      const action = BidBreakdownActions.loadBidBreakdowns();
      const result = bidBreakdownReducer(initialBidBreakdownState, action);

      expect(result.loaded).toBe(false);
    });
  });

  describe('bidBreakdownsLoaded action', () => {
    it('should set bidBreakdowns and loaded to true', () => {
      const action = BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdowns: mockBidBreakdowns });
      const result = bidBreakdownReducer(initialBidBreakdownState, action);

      expect(result.bidBreakdowns).toEqual(mockBidBreakdowns);
      expect(result.loaded).toBe(true);
    });
  });

  describe('bidBreakdownsLoadError action', () => {
    it('should clear bidBreakdowns and set loaded to false', () => {
      const error = { message: 'Test error' };
      const action = BidBreakdownActions.bidBreakdownsLoadError({ error });
      const result = bidBreakdownReducer(initialBidBreakdownState, action);

      expect(result.bidBreakdowns).toEqual([]);
      expect(result.loaded).toBe(false);
    });
  });

  describe('state transitions', () => {
    it('should handle loading then success', () => {
      let state = bidBreakdownReducer(initialBidBreakdownState, BidBreakdownActions.loadBidBreakdowns());
      expect(state.loaded).toBe(false);

      state = bidBreakdownReducer(state, BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdowns: mockBidBreakdowns }));
      expect(state.loaded).toBe(true);
      expect(state.bidBreakdowns).toEqual(mockBidBreakdowns);
    });

    it('should handle loading then error', () => {
      let state = bidBreakdownReducer(initialBidBreakdownState, BidBreakdownActions.loadBidBreakdowns());
      expect(state.loaded).toBe(false);

      const error = { message: 'Network error' };
      state = bidBreakdownReducer(state, BidBreakdownActions.bidBreakdownsLoadError({ error }));
      expect(state.loaded).toBe(false);
    });
  });
  describe('selectedBidBreakdownItem action', () => {
    it('should set selectedBidBreakdownItem', () => {
      const selectedItem: BidBreakdownItem = {
        name: 'System',
        unallocatedCost: 9999,
        groupedBy: 'System',
        roundTotal: 10,
        autoAllocationMethod: 'Material',
      };
      const action = BidBreakdownActions.selectedBidBreakdownItem({ bidBreakdownItem: selectedItem });
      const result = bidBreakdownReducer(initialBidBreakdownState, action);

      expect(result.selectedBidBreakdownItem).toEqual(selectedItem);
    });

    it('should not affect other state properties when selecting an item', () => {
      const stateWithData: BidBreakdownState = {
        ...initialBidBreakdownState,
        bidBreakdowns: mockBidBreakdowns,
        loaded: true,
      };
      const selectedItem = mockBidBreakdowns[1];
      const action = BidBreakdownActions.selectedBidBreakdownItem({ bidBreakdownItem: selectedItem });
      const result = bidBreakdownReducer(stateWithData, action);

      expect(result.selectedBidBreakdownItem).toEqual(selectedItem);
      expect(result.bidBreakdowns).toEqual(mockBidBreakdowns);
      expect(result.loaded).toBe(true);
    });
  });
});
