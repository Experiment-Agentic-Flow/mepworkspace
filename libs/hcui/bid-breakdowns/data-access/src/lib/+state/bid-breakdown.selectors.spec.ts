import {
  AllocationMethod,
  BidBreakdown,
  BidBreakdownDefinition,
  BidBreakdownGroupBy,
  LoadBidBreakdownState,
} from '@hcworkspace/hcui/bid-breakdowns/model';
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
          groupedBy: [{ fieldName: 'System' }] as BidBreakdownGroupBy[],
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
        groupedBy: [{ fieldName: 'Category' }] as BidBreakdownGroupBy[],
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

  describe('getBidBreakdowns', () => {
    ['Loading', 'Calculating', 'Error', 'Init'].forEach((loadState) => {
      it(`should return empty array when load state is ${loadState}`, () => {
        const mockBidBreakdowns: BidBreakdown[] = [
          {
            id: 'bd-1',
            description: 'Test Breakdown',
          } as BidBreakdown,
        ];
        initialState.bidBreakdowns = mockBidBreakdowns;
        initialState.loadBidBreakdownState = loadState as LoadBidBreakdownState;
        const result = bidBreakdownQuery.getBidBreakdowns(storeState);
        expect(result).toEqual([]);
      });
    });

    it('should return bid breakdowns when load state is success', () => {
      const mockBidBreakdowns: BidBreakdown[] = [
        {
          id: 'bd-1',
          description: 'Test Breakdown',
        } as BidBreakdown,
      ];
      initialState.bidBreakdowns = mockBidBreakdowns;
      initialState.loadBidBreakdownState = 'Success';
      const result = bidBreakdownQuery.getBidBreakdowns(storeState);
      expect(result).toEqual(mockBidBreakdowns);
    });
  });

  describe('getCalculationStatus', () => {
    it('should return the calculation status', () => {
      initialState.calculationSagaState = 'PendingCalculation';
      const result = bidBreakdownQuery.getCalculationStatus(storeState);
      expect(result).toBe('PendingCalculation');
    });
  });

  describe('getLoadBidBreakdownState', () => {
    it('should return the load bid breakdown state', () => {
      initialState.loadBidBreakdownState = 'Loading';
      const result = bidBreakdownQuery.getLoadBidBreakdownState(storeState);
      expect(result).toBe('Loading');
    });
  });

  describe('getActiveHubEstimateId', () => {
    it('should return null when no hub is active', () => {
      const result = bidBreakdownQuery.getActiveHubEstimateId(storeState);
      expect(result).toBeNull();
    });

    it('should return the active hub estimateId', () => {
      initialState.activeHubEstimateId = 'est-1';
      const result = bidBreakdownQuery.getActiveHubEstimateId(storeState);
      expect(result).toBe('est-1');
    });
  });
});
