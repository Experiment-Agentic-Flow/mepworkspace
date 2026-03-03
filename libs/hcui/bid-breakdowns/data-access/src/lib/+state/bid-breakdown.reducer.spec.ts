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

  describe('loadBidBreakdownDefinitions action', () => {
    it('should set loaded to false and reset the selected bid breakdown definition', () => {
      const state = {
        ...initialBidBreakdownState,
        bidBreakdownDefinitions: mockBidBreakdowns,
        loaded: true,
        selectedBidBreakdownDefinition: mockBidBreakdowns[0],
      };
      const action = BidBreakdownActions.loadBidBreakdownDefinitions();
      const result = bidBreakdownReducer(state, action);

      expect(result.loaded).toBe(false);
      expect(result.bidBreakdownDefinitions).toEqual([]);
      expect(result.selectedBidBreakdownDefinition).toBeNull();
    });
  });

  describe('bidBreakdownsLoaded action', () => {
    it('should set bidBreakdownDefinitions and loaded to true', () => {
      let state = bidBreakdownReducer(initialBidBreakdownState, BidBreakdownActions.loadBidBreakdownDefinitions());
      expect(state.loaded).toBe(false);

      state = bidBreakdownReducer(
        state,
        BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdownDefinitions: mockBidBreakdowns })
      );
      expect(state.loaded).toBe(true);
      expect(state.bidBreakdownDefinitions).toEqual(mockBidBreakdowns);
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

  describe('selectBidBreakdownDefinition action', () => {
    it('should set selectedBidBreakdownDefinition', () => {
      const stateWithData: BidBreakdownState = {
        ...initialBidBreakdownState,
        bidBreakdownDefinitions: mockBidBreakdowns,
        loaded: true,
      };
      const selectedItem = mockBidBreakdowns[1];
      const action = BidBreakdownActions.selectBidBreakdownDefinition({ bidBreakdownDefinition: selectedItem });
      const result = bidBreakdownReducer(stateWithData, action);

      expect(result.selectedBidBreakdownDefinition).toEqual(selectedItem);
      expect(result.bidBreakdownDefinitions).toEqual(mockBidBreakdowns);
      expect(result.loaded).toBe(true);
    });
  });

  describe('clearSelectedBidBreakdownDefinition action', () => {
    it('should clear selectedBidBreakdownDefinition', () => {
      const stateWithSelection: BidBreakdownState = {
        ...initialBidBreakdownState,
        selectedBidBreakdownDefinition: mockBidBreakdowns[0],
      };
      const action = BidBreakdownActions.clearSelectedBidBreakdownDefinition();
      const result = bidBreakdownReducer(stateWithSelection, action);
      expect(result.selectedBidBreakdownDefinition).toBeNull();
    });
  });
});
