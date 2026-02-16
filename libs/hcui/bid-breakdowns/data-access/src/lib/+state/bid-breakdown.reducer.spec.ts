import { bidBreakdownReducer, initialBidBreakdownState, BidBreakdownState } from './bid-breakdown.reducer';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { BidBreakdownItem } from '@hcworkspace/hcui/bid-breakdowns/model';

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

  describe('unknown action', () => {
    it('should return the default state', () => {
      const action = { type: 'Unknown' };
      const result = bidBreakdownReducer(initialBidBreakdownState, action as any);

      expect(result).toBe(initialBidBreakdownState);
    });
  });

  describe('loadBidBreakdowns action', () => {
    it('should set loaded to false and isBusy to true', () => {
      const action = BidBreakdownActions.loadBidBreakdowns();
      const result = bidBreakdownReducer(initialBidBreakdownState, action);

      expect(result.loaded).toBe(false);
      expect(result.isBusy).toBe(true);
      expect(result.error).toBe(null);
    });
  });

  describe('bidBreakdownsLoaded action', () => {
    it('should set bidBreakdowns, loaded to true, and isBusy to false', () => {
      const action = BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdowns: mockBidBreakdowns });
      const result = bidBreakdownReducer(initialBidBreakdownState, action);

      expect(result.bidBreakdowns).toEqual(mockBidBreakdowns);
      expect(result.loaded).toBe(true);
      expect(result.isBusy).toBe(false);
      expect(result.error).toBe(null);
    });
  });

  describe('bidBreakdownsLoadError action', () => {
    it('should set error, clear bidBreakdowns, and set loaded to false', () => {
      const error = { message: 'Test error' };
      const action = BidBreakdownActions.bidBreakdownsLoadError({ error });
      const result = bidBreakdownReducer(initialBidBreakdownState, action);

      expect(result.error).toEqual(error);
      expect(result.bidBreakdowns).toEqual([]);
      expect(result.loaded).toBe(false);
      expect(result.isBusy).toBe(false);
    });
  });

  describe('state transitions', () => {
    it('should handle loading then success', () => {
      let state = bidBreakdownReducer(initialBidBreakdownState, BidBreakdownActions.loadBidBreakdowns());
      expect(state.isBusy).toBe(true);
      expect(state.loaded).toBe(false);

      state = bidBreakdownReducer(state, BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdowns: mockBidBreakdowns }));
      expect(state.isBusy).toBe(false);
      expect(state.loaded).toBe(true);
      expect(state.bidBreakdowns).toEqual(mockBidBreakdowns);
    });

    it('should handle loading then error', () => {
      let state = bidBreakdownReducer(initialBidBreakdownState, BidBreakdownActions.loadBidBreakdowns());
      expect(state.isBusy).toBe(true);

      const error = { message: 'Network error' };
      state = bidBreakdownReducer(state, BidBreakdownActions.bidBreakdownsLoadError({ error }));
      expect(state.isBusy).toBe(false);
      expect(state.loaded).toBe(false);
      expect(state.error).toEqual(error);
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
      expect(result.isBusy).toBe(false);
      expect(result.error).toBe(null);
    });
  });
});
