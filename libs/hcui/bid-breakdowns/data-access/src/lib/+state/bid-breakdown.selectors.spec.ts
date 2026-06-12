import { AllocationMethod, BidBreakdown, BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';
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
          id: '1',
          estimateId: 'est-1',
          groupedBy: ['System'],
          roundTotal: 10,
          autoAllocationMethod: 'Material' as AllocationMethod,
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
        id: 'selected-id',
        estimateId: 'est-1',
        groupedBy: ['Category'],
        roundTotal: 5,
        autoAllocationMethod: 'Labour' as AllocationMethod,
      };
      const stateWithSelection: BidBreakdownState = {
        ...initialState,
        selectedBidBreakdownDefinition: selectedItem,
      };
      const result = bidBreakdownQuery.getSelectedBidBreakdownDefinition.projector(stateWithSelection);
      expect(result).toEqual(selectedItem);
    });
  });

  describe('getBidBreakdownsLoaded', () => {
    it('should return false when not loaded', () => {
      const result = bidBreakdownQuery.getBidBreakdownsLoaded(storeState);
      expect(result).toBe(false);
    });

    it('should return true when loaded', () => {
      initialState.bidBreakdownsLoaded = true;
      const result = bidBreakdownQuery.getBidBreakdownsLoaded(storeState);
      expect(result).toBe(true);
    });
  });

  describe('getBidBreakdowns', () => {
    it('should return empty array when not loaded', () => {
      const result = bidBreakdownQuery.getBidBreakdowns(storeState);
      expect(result).toEqual([]);
    });

    it('should return bid breakdowns when loaded', () => {
      const mockBidBreakdowns: BidBreakdown[] = [
        {
          id: 'bd-1',
          description: 'Test Breakdown',
        },
      ];
      initialState.bidBreakdowns = mockBidBreakdowns;
      initialState.bidBreakdownsLoaded = true;
      const result = bidBreakdownQuery.getBidBreakdowns(storeState);
      expect(result).toEqual(mockBidBreakdowns);
    });
  });

  describe('getCalculationStatus', () => {
    it('should return empty string from initial state', () => {
      const result = bidBreakdownQuery.getCalculationStatus(storeState);
      expect(result).toBe('');
    });

    it('should return the current calculation status', () => {
      initialState.calculationStatus = 'Completed';
      const result = bidBreakdownQuery.getCalculationStatus(storeState);
      expect(result).toBe('Completed');
    });
  });
});
