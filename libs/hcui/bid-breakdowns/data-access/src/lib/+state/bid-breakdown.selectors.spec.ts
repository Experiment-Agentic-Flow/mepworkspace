import { AllocationMethod, BidBreakdownDefinition, BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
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
      const mockBidBreakdowns: BidBreakdownView[] = [
        {
          description: 'Test Breakdown',
          total: 1000,
          totalPerQty: 100,
          quantity: 10,
          totalMaterialAndLabor: 800,
          material: 400,
          totalLaborHrs: 20,
          totalLabor: 400,
          labor: 300,
          laborHrs: 15,
          laborFact: 50,
          laborFactHrs: 3,
          indLabor: 50,
          indLaborHrs: 2,
          equipment: 50,
          genExp: 30,
          subcontractors: 20,
          quotes: 10,
          adjustments: 5,
          overhead: 40,
          markup: 45,
          materialPerQty: 40,
          totalLaborPerQty: 40,
          totalMaterialAndLaborPerQty: 80,
          equipmentPerQty: 5,
          genExpPerQty: 3,
          subcontractorsPerQty: 2,
          quotesPerQty: 1,
          overheadPerQty: 4,
          markupPerQty: 4.5,
          adjustmentsPerQty: 0.5,
        },
      ];
      initialState.bidBreakdowns = mockBidBreakdowns;
      initialState.bidBreakdownsLoaded = true;
      const result = bidBreakdownQuery.getBidBreakdowns(storeState);
      expect(result).toEqual(mockBidBreakdowns);
    });
  });
});
