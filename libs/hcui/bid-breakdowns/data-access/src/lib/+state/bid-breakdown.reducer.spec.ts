import { BidBreakdownDefinition, BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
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

  const mockBidBreakdownViews = [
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
    {
      description: 'Test Breakdown2',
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
  ] as BidBreakdownView[];

  describe('loadBidBreakdownDefinitions action', () => {
    it('should set loaded to false and reset the selected bid breakdown definition', () => {
      const state = {
        ...initialBidBreakdownState,
        bidBreakdownDefinitions: mockBidBreakdowns,
        bidBreakdownDefinitionsLoaded: true,
        selectedBidBreakdownDefinition: mockBidBreakdowns[0],
      };
      const action = BidBreakdownActions.loadBidBreakdownDefinitions();
      const result = bidBreakdownReducer(state, action);

      expect(result.bidBreakdownDefinitionsLoaded).toBe(false);
      expect(result.bidBreakdownDefinitions).toEqual([]);
      expect(result.selectedBidBreakdownDefinition).toBeNull();
    });
  });

  describe('bidBreakdownDefinitionsLoaded action', () => {
    it('should set bidBreakdownDefinitions and loaded to true', () => {
      let state = bidBreakdownReducer(initialBidBreakdownState, BidBreakdownActions.loadBidBreakdownDefinitions());
      expect(state.bidBreakdownDefinitionsLoaded).toBe(false);

      state = bidBreakdownReducer(
        state,
        BidBreakdownActions.bidBreakdownDefinitionsLoaded({ bidBreakdownDefinitions: mockBidBreakdowns })
      );
      expect(state.bidBreakdownDefinitionsLoaded).toBe(true);
      expect(state.bidBreakdownDefinitions).toEqual(mockBidBreakdowns);
    });
  });

  describe('bidBreakdownDefinitionsLoadError action', () => {
    it('should clear bidBreakdownDefinitions and set loaded to false', () => {
      const error = { message: 'Test error' };
      const action = BidBreakdownActions.bidBreakdownDefinitionsLoadError({ error });
      const result = bidBreakdownReducer(initialBidBreakdownState, action);

      expect(result.bidBreakdownDefinitions).toEqual([]);
      expect(result.bidBreakdownDefinitionsLoaded).toBe(false);
    });
  });

  describe('selectBidBreakdownDefinition action', () => {
    it('should set selectedBidBreakdownDefinition', () => {
      const stateWithData: BidBreakdownState = {
        ...initialBidBreakdownState,
        bidBreakdownDefinitions: mockBidBreakdowns,
        bidBreakdownDefinitionsLoaded: true,
      };
      const selectedItem = mockBidBreakdowns[1];
      const action = BidBreakdownActions.selectBidBreakdownDefinition({ bidBreakdownDefinition: selectedItem });
      const result = bidBreakdownReducer(stateWithData, action);

      expect(result.selectedBidBreakdownDefinition).toEqual(selectedItem);
      expect(result.bidBreakdownDefinitions).toEqual(mockBidBreakdowns);
      expect(result.bidBreakdownDefinitionsLoaded).toBe(true);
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

  describe('loadBidBreakdowns action', () => {
    it('should set bidBreakdownsLoaded to false and reset bidBreakdowns', () => {
      const state = {
        ...initialBidBreakdownState,
        bidBreakdowns: mockBidBreakdownViews,
        bidBreakdownsLoaded: true,
      };
      const action = BidBreakdownActions.loadBidBreakdowns({ bidBreakdownDefinitionId: '1' });
      const result = bidBreakdownReducer(state, action);

      expect(result.bidBreakdownsLoaded).toBe(false);
      expect(result.bidBreakdowns).toEqual([]);
    });
  });

  describe('bidBreakdownsLoaded action', () => {
    it('should set bidBreakdowns and bidBreakdownsLoaded on true', () => {
      let state = bidBreakdownReducer(
        initialBidBreakdownState,
        BidBreakdownActions.loadBidBreakdowns({ bidBreakdownDefinitionId: '1' })
      );
      expect(state.bidBreakdownsLoaded).toBe(false);

      state = bidBreakdownReducer(
        state,
        BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdowns: mockBidBreakdownViews })
      );
      expect(state.bidBreakdownsLoaded).toBe(true);
      expect(state.bidBreakdowns).toEqual(mockBidBreakdownViews);
    });
  });

  describe('bidBreakdownsLoadError action', () => {
    it('should clear bidBreakdowns and set bidBreakdownsLoaded to false', () => {
      const error = { message: 'Test error' };
      const action = BidBreakdownActions.bidBreakdownsLoadError({ error });
      const result = bidBreakdownReducer(initialBidBreakdownState, action);

      expect(result.bidBreakdowns).toEqual([]);
      expect(result.bidBreakdownsLoaded).toBe(false);
    });
  });
});
