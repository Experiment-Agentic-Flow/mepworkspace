import { BidBreakdown, BidBreakdownDefinition, CalculationStatus } from '@hcworkspace/hcui/bid-breakdowns/model';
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

  const mockBidBreakdown = [
    {
      description: 'Test Breakdown',
    },
    {
      description: 'Test Breakdown2',
    },
  ] as BidBreakdown[];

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

  describe('loadBidBreakdowns action', () => {
    it('should set bidBreakdownsLoaded to false and reset bidBreakdowns', () => {
      const state = {
        ...initialBidBreakdownState,
        bidBreakdowns: mockBidBreakdown,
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

      state = bidBreakdownReducer(state, BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdowns: mockBidBreakdown }));
      expect(state.bidBreakdownsLoaded).toBe(true);
      expect(state.bidBreakdowns).toEqual(mockBidBreakdown);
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

  describe('getCalculationStatus action', () => {
    it('should reset calculationStatus to null', () => {
      const state: BidBreakdownState = { ...initialBidBreakdownState, calculationStatus: 'Completed' };
      const result = bidBreakdownReducer(state, BidBreakdownActions.getCalculationStatus());

      expect(result.calculationStatus).toBe(null);
    });
  });

  describe('getCalculationStatusSuccess action', () => {
    it('should set calculationStatus from the returned status', () => {
      const status: CalculationStatus = { estimateId: 'est-1', currentState: 'CompletedCalculation' };
      const result = bidBreakdownReducer(
        initialBidBreakdownState,
        BidBreakdownActions.getCalculationStatusSuccess({ status })
      );

      expect(result.calculationStatus).toBe('CompletedCalculation');
    });
  });

  describe('getCalculationStatusFailed action', () => {
    it('should reset calculationStatus to FailedCalculation', () => {
      const state: BidBreakdownState = { ...initialBidBreakdownState, calculationStatus: 'PendingCalculation' };
      const result = bidBreakdownReducer(state, BidBreakdownActions.getCalculationStatusFailed());

      expect(result.calculationStatus).toBe('FailedCalculation');
    });
  });

  describe('bidBreakdownCalculationCompleted action', () => {
    it('should set calculationStatus to CompletedCalculation', () => {
      const state: BidBreakdownState = { ...initialBidBreakdownState, calculationStatus: 'PendingCalculation' };
      const result = bidBreakdownReducer(
        state,
        BidBreakdownActions.bidBreakdownCalculationCompleted({
          estimateId: 'est-1',
          applicationId: 'app-1',
          customerId: 'customer-1',
        })
      );

      expect(result.calculationStatus).toBe('CompletedCalculation');
    });
  });

  describe('bidBreakdownCalculationFailed action', () => {
    it('should set calculationStatus to FailedCalculation', () => {
      const state: BidBreakdownState = { ...initialBidBreakdownState, calculationStatus: 'PendingCalculation' };
      const result = bidBreakdownReducer(
        state,
        BidBreakdownActions.bidBreakdownCalculationFailed({
          estimateId: 'est-1',
          applicationId: 'app-1',
          customerId: 'customer-1',
          result: 'Error',
        })
      );

      expect(result.calculationStatus).toBe('FailedCalculation');
    });
  });
});
