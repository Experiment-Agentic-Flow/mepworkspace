import { BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { bidBreakdownReducer, BidBreakdownState, initialBidBreakdownState } from './bid-breakdown.reducer';

describe('BidBreakdown Reducer', () => {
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

  describe('loadBidBreakdowns action', () => {
    it('should set loaded to false', () => {
      const action = BidBreakdownActions.loadBidBreakdowns();
      const result = bidBreakdownReducer(initialBidBreakdownState, action);

      expect(result.loaded).toBe(false);
    });
  });

  describe('bidBreakdownsLoaded action', () => {
    it('should set bidBreakdownDefinitions and loaded to true', () => {
      const action = BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdownDefinitions: mockBidBreakdowns });
      const result = bidBreakdownReducer(initialBidBreakdownState, action);

      expect(result.bidBreakdownDefinitions).toEqual(mockBidBreakdowns);
      expect(result.loaded).toBe(true);
    });
  });

  describe('bidBreakdownsLoadError action', () => {
    it('should clear bidBreakdownDefinitions and set loaded to false', () => {
      const error = { message: 'Test error' };
      const action = BidBreakdownActions.bidBreakdownsLoadError({ error });
      const result = bidBreakdownReducer(initialBidBreakdownState, action);

      expect(result.bidBreakdownDefinitions).toEqual([]);
      expect(result.loaded).toBe(false);
    });
  });

  describe('state transitions', () => {
    it('should handle loading then success', () => {
      let state = bidBreakdownReducer(initialBidBreakdownState, BidBreakdownActions.loadBidBreakdowns());
      expect(state.loaded).toBe(false);

      state = bidBreakdownReducer(state, BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdownDefinitions: mockBidBreakdowns }));
      expect(state.loaded).toBe(true);
      expect(state.bidBreakdownDefinitions).toEqual(mockBidBreakdowns);
    });

    it('should handle loading then error', () => {
      let state = bidBreakdownReducer(initialBidBreakdownState, BidBreakdownActions.loadBidBreakdowns());
      expect(state.loaded).toBe(false);

      const error = { message: 'Network error' };
      state = bidBreakdownReducer(state, BidBreakdownActions.bidBreakdownsLoadError({ error }));
      expect(state.loaded).toBe(false);
    });
  });
  describe('selectedBidBreakdownDefinition action', () => {
    it('should set selectedBidBreakdownDefinition', () => {
      const selectedItem: BidBreakdownDefinition = {
        name: 'System',
        unallocatedCost: 9999,
        groupedBy: 'System',
        roundTotal: 10,
        autoAllocationMethod: 'Material',
      };
      const action = BidBreakdownActions.selectedBidBreakdownDefinition({ bidBreakdownDefinition: selectedItem });
      const result = bidBreakdownReducer(initialBidBreakdownState, action);

      expect(result.selectedBidBreakdownDefinition).toEqual(selectedItem);
    });

    it('should not affect other state properties when selecting an item', () => {
      const stateWithData: BidBreakdownState = {
        ...initialBidBreakdownState,
        bidBreakdownDefinitions: mockBidBreakdowns,
        loaded: true,
      };
      const selectedItem = mockBidBreakdowns[1];
      const action = BidBreakdownActions.selectedBidBreakdownDefinition({ bidBreakdownDefinition: selectedItem });
      const result = bidBreakdownReducer(stateWithData, action);

      expect(result.selectedBidBreakdownDefinition).toEqual(selectedItem);
      expect(result.bidBreakdownDefinitions).toEqual(mockBidBreakdowns);
      expect(result.loaded).toBe(true);
    });
  });
});
