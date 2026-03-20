import { BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';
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

  describe('getBidBreakdownDefinitionsLoaded', () => {
    it('should return false when not loaded', () => {
      const result = bidBreakdownQuery.getBidBreakdownDefinitionsLoaded(storeState);
      expect(result).toBe(false);
    });

    it('should return true when loaded', () => {
      initialState.bidBreakdownDefinitionsLoaded = true;
      const result = bidBreakdownQuery.getBidBreakdownDefinitionsLoaded(storeState);
      expect(result).toBe(true);
    });
  });

  describe('getBidBreakdownDefinitions', () => {
    it('should return empty array when not loaded', () => {
      const result = bidBreakdownQuery.getBidBreakdownDefinitions(storeState);
      expect(result).toEqual([]);
    });

    it('should return bid breakdowns when loaded', () => {
      const mockBidBreakdowns: BidBreakdownDefinition[] = [
        {
          name: 'System',
          unallocatedCost: 9999,
          groupedBy: 'System',
          roundTotal: 10,
          autoAllocationMethod: 'Material',
        },
      ];
      initialState.bidBreakdownDefinitions = mockBidBreakdowns;
      initialState.bidBreakdownDefinitionsLoaded = true;
      const result = bidBreakdownQuery.getBidBreakdownDefinitions(storeState);
      expect(result).toEqual(mockBidBreakdowns);
    });
  });

  describe('getSelectedBidBreakdownDefinition', () => {
    it('should return the selected bid breakdown item when present', () => {
      const selectedItem: BidBreakdownDefinition = {
        name: 'Selected System',
        unallocatedCost: 5000,
        groupedBy: 'Category',
        roundTotal: 5,
        autoAllocationMethod: 'Labor',
      };
      const stateWithSelection: BidBreakdownState = {
        ...initialState,
        selectedBidBreakdownDefinition: selectedItem,
      };
      const result = bidBreakdownQuery.getSelectedBidBreakdownDefinition.projector(stateWithSelection);
      expect(result).toEqual(selectedItem);
    });
  });
});
