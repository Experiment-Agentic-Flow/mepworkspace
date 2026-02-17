import { BidBreakdownItem } from '@hcworkspace/hcui/bid-breakdowns/model';
import { cloneDeep } from 'lodash';
import {
  BID_BREAKDOWN_FEATURE_KEY,
  BidBreakdownPartialState,
  BidBreakdownState,
  initialBidBreakdownState,
} from './bid-breakdown.reducer';
import { bidBreakdownQuery } from './bid-breakdown.selectors';

describe('BidBreakdown Selectors', () => {
  let initialState: BidBreakdownState;
  let storeState: BidBreakdownPartialState;

  beforeEach(() => {
    initialState = cloneDeep(initialBidBreakdownState);
    storeState = {
      [BID_BREAKDOWN_FEATURE_KEY]: initialState,
    };
  });

  describe('getLoaded', () => {
    it('should return false when not loaded', () => {
      const result = bidBreakdownQuery.getLoaded(storeState);
      expect(result).toBe(false);
    });

    it('should return true when loaded', () => {
      initialState.loaded = true;
      const result = bidBreakdownQuery.getLoaded(storeState);
      expect(result).toBe(true);
    });
  });

  describe('getBidBreakdowns', () => {
    it('should return empty array when not loaded', () => {
      const result = bidBreakdownQuery.getBidBreakdowns(storeState);
      expect(result).toEqual([]);
    });

    it('should return bid breakdowns when loaded', () => {
      const mockBidBreakdowns: BidBreakdownItem[] = [
        {
          name: 'System',
          unallocatedCost: 9999,
          groupedBy: 'System',
          roundTotal: 10,
          autoAllocationMethod: 'Material',
        },
      ];
      initialState.bidBreakdowns = mockBidBreakdowns;
      initialState.loaded = true;
      const result = bidBreakdownQuery.getBidBreakdowns(storeState);
      expect(result).toEqual(mockBidBreakdowns);
    });
  });

  describe('getError', () => {
    it('should return null when no error', () => {
      const result = bidBreakdownQuery.getError(storeState);
      expect(result).toBe(null);
    });

    it('should return error when present', () => {
      initialState.error = { message: 'Test error' };
      const result = bidBreakdownQuery.getError(storeState);
      expect(result).toEqual({ message: 'Test error' });
    });
  });

  describe('getStatus', () => {
    it('should return isBusy status', () => {
      initialState.isBusy = true;
      const result = bidBreakdownQuery.getStatus(storeState);
      expect(result).toBe(true);
    });
  });
});
