import { BidBreakdownState } from './bid-breakdown.reducer';
import { bidBreakdownQuery } from './bid-breakdown.selectors';
import { BidBreakdownItem } from '@hcworkspace/hcui/bid-breakdowns/model';

describe('BidBreakdown Selectors', () => {
  const mockBidBreakdowns: BidBreakdownItem[] = [
    {
      name: 'System',
      unallocatedCost: 9999,
      groupedBy: 'System',
      roundTotal: 10,
      autoAllocationMethod: 'Material',
    },
  ];

  const initialState: BidBreakdownState = {
    bidBreakdowns: [],
    loaded: false,
    error: null,
    isBusy: false,
  };

  const loadedState: BidBreakdownState = {
    bidBreakdowns: mockBidBreakdowns,
    loaded: true,
    error: null,
    isBusy: false,
  };

  const errorState: BidBreakdownState = {
    bidBreakdowns: [],
    loaded: false,
    error: { message: 'Test error' },
    isBusy: false,
  };

  describe('getLoaded', () => {
    it('should return false when not loaded', () => {
      const result = bidBreakdownQuery.getLoaded.projector(initialState);
      expect(result).toBe(false);
    });

    it('should return true when loaded', () => {
      const result = bidBreakdownQuery.getLoaded.projector(loadedState);
      expect(result).toBe(true);
    });
  });

  describe('getBidBreakdowns', () => {
    it('should return empty array when not loaded', () => {
      const result = bidBreakdownQuery.getBidBreakdowns.projector(initialState, false);
      expect(result).toEqual([]);
    });

    it('should return bid breakdowns when loaded', () => {
      const result = bidBreakdownQuery.getBidBreakdowns.projector(loadedState, true);
      expect(result).toEqual(mockBidBreakdowns);
    });
  });

  describe('getError', () => {
    it('should return null when no error', () => {
      const result = bidBreakdownQuery.getError.projector(initialState);
      expect(result).toBe(null);
    });

    it('should return error when present', () => {
      const result = bidBreakdownQuery.getError.projector(errorState);
      expect(result).toEqual({ message: 'Test error' });
    });
  });

  describe('getStatus', () => {
    it('should return isBusy status', () => {
      const busyState = { ...initialState, isBusy: true };
      const result = bidBreakdownQuery.getStatus.projector(busyState);
      expect(result).toBe(true);
    });
  });
  describe('getSelectedBidBreakdownItem', () => {

    it('should return the selected bid breakdown item when present', () => {
      const selectedItem: BidBreakdownItem = {
        name: 'Selected System',
        unallocatedCost: 5000,
        groupedBy: 'Category',
        roundTotal: 5,
        autoAllocationMethod: 'Labor',
      };
      const stateWithSelection: BidBreakdownState = {
        ...loadedState,
        selectedBidBreakdownItem: selectedItem,
      };
      const result = bidBreakdownQuery.getSelectedBidBreakdownItem.projector(stateWithSelection);
      expect(result).toEqual(selectedItem);
    });
  });
});
