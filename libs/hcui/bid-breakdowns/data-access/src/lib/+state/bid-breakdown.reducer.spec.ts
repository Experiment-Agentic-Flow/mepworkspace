import {
  BidBreakdown,
  BidBreakdownDefinition,
  BidBreakdownGroupBy,
  CalculationStatusState,
} from '@hcworkspace/hcui/bid-breakdowns/model';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { bidBreakdownReducer, BidBreakdownState, initialBidBreakdownState } from './bid-breakdown.reducer';

describe('BidBreakdown Reducer', () => {
  const mockBidBreakdowns: BidBreakdownDefinition[] = [
    {
      name: 'System',
      groupedBy: [{ fieldName: 'System' }] as BidBreakdownGroupBy[],
      autoAllocationMethod: 'Material',
    },
    {
      name: 'Unit',
      groupedBy: [{ fieldName: 'Unit' }] as BidBreakdownGroupBy[],
      roundTotal: 1000,
      autoAllocationMethod: 'Labour',
    },
  ] as BidBreakdownDefinition[];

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

  describe('loadBidBreakdownsWithSagaState action', () => {
    it('should set loadBidBreakdownState to loading and reset bidBreakdowns', () => {
      const state = {
        ...initialBidBreakdownState,
        bidBreakdowns: mockBidBreakdown,
        bidBreakdownsLoaded: true,
      };
      const action = BidBreakdownActions.loadBidBreakdownsWithSagaState({ bidBreakdownDefinitionId: '1' });
      const result = bidBreakdownReducer(state, action);

      expect(result.bidBreakdowns).toEqual([]);
      expect(result.loadBidBreakdownState).toBe('Loading');
    });
  });

  describe('bidBreakdownsLoaded action', () => {
    ['PendingCalculation', 'Waiting'].forEach((calculationStatus) => {
      it(`should set bidBreakdowns and loadBidBreakdownState to calculating when calculationStatus is ${calculationStatus}`, () => {
        let state = bidBreakdownReducer(
          initialBidBreakdownState,
          BidBreakdownActions.loadBidBreakdownsWithSagaState({ bidBreakdownDefinitionId: '1' })
        );
        expect(state.loadBidBreakdownState).toBe('Loading');

        state = bidBreakdownReducer(
          state,
          BidBreakdownActions.bidBreakdownsLoaded({
            bidBreakdowns: mockBidBreakdown,
            calculationStatus: calculationStatus as CalculationStatusState,
          })
        );
        expect(state.loadBidBreakdownState).toBe('Calculating');
        expect(state.bidBreakdowns).toEqual(mockBidBreakdown);
        expect(state.calculationSagaState).toEqual(calculationStatus as CalculationStatusState);
      });
    });

    ['CompletedCalculation', 'FailedCalculation', 'NotFound'].forEach((calculationStatus) => {
      it(`should set bidBreakdowns and loadBidBreakdownState on success when calculationStatus is ${calculationStatus}`, () => {
        let state = bidBreakdownReducer(
          initialBidBreakdownState,
          BidBreakdownActions.loadBidBreakdownsWithSagaState({ bidBreakdownDefinitionId: '1' })
        );
        expect(state.loadBidBreakdownState).toBe('Loading');

        state = bidBreakdownReducer(
          state,
          BidBreakdownActions.bidBreakdownsLoaded({
            bidBreakdowns: mockBidBreakdown,
            calculationStatus: calculationStatus as CalculationStatusState,
          })
        );
        expect(state.loadBidBreakdownState).toBe('Success');
        expect(state.bidBreakdowns).toEqual(mockBidBreakdown);
        expect(state.calculationSagaState).toEqual(calculationStatus as CalculationStatusState);
      });
    });
  });

  describe('bidBreakdownsLoadError action', () => {
    it('should clear bidBreakdowns and set calculationSagaState to null and loadBidBreakdownState to error', () => {
      const error = { message: 'Test error' };
      const action = BidBreakdownActions.bidBreakdownsLoadError({ error });
      const result = bidBreakdownReducer(initialBidBreakdownState, action);

      expect(result.bidBreakdowns).toEqual([]);
      expect(result.calculationSagaState).toBeNull();
      expect(result.loadBidBreakdownState).toBe('Error');
    });
  });

  describe('bidBreakdownCalculationCompleted action', () => {
    it('should set calculationSagaState to CompletedCalculation', () => {
      const state: BidBreakdownState = { ...initialBidBreakdownState, calculationSagaState: 'PendingCalculation' };
      const result = bidBreakdownReducer(
        state,
        BidBreakdownActions.bidBreakdownCalculationCompleted({
          estimateId: 'est-1',
          applicationId: 'app-1',
          customerId: 'customer-1',
        })
      );

      expect(result.calculationSagaState).toBe('CompletedCalculation');
      expect(result.loadBidBreakdownState).toBe('Loading');
    });
  });

  describe('bidBreakdownCalculationFailed action', () => {
    it('should set calculationSagaState to FailedCalculation', () => {
      const state: BidBreakdownState = { ...initialBidBreakdownState, calculationSagaState: 'PendingCalculation' };
      const result = bidBreakdownReducer(
        state,
        BidBreakdownActions.bidBreakdownCalculationFailed({
          estimateId: 'est-1',
          applicationId: 'app-1',
          customerId: 'customer-1',
          result: 'Error',
        })
      );

      expect(result.calculationSagaState).toBe('FailedCalculation');
      expect(result.loadBidBreakdownState).toBe('Error');
    });
  });

  describe('initBidBreakdownView action', () => {
    it('should reset bidBreakdowns, calculationSagaState, and loadBidBreakdownState', () => {
      const state: BidBreakdownState = {
        ...initialBidBreakdownState,
        bidBreakdowns: mockBidBreakdown,
        calculationSagaState: 'CompletedCalculation',
        loadBidBreakdownState: 'Success',
      };
      const action = BidBreakdownActions.initBidBreakdownView();
      const result = bidBreakdownReducer(state, action);

      expect(result.bidBreakdowns).toEqual([]);
      expect(result.calculationSagaState).toBeNull();
      expect(result.loadBidBreakdownState).toBe('Init');
    });
  });

  describe('createBidBreakdownCalculationHub action', () => {
    it('should set activeHubEstimateId to the estimateId in the payload', () => {
      const action = BidBreakdownActions.createBidBreakdownCalculationHub({ estimateId: 'est-1' });
      const result = bidBreakdownReducer(initialBidBreakdownState, action);

      expect(result.activeHubEstimateId).toBe('est-1');
    });
  });

  describe('stopBidBreakdownCalculationHub action', () => {
    it('should clear activeHubEstimateId', () => {
      const state: BidBreakdownState = { ...initialBidBreakdownState, activeHubEstimateId: 'est-1' };
      const action = BidBreakdownActions.stopBidBreakdownCalculationHub({ estimateId: 'est-1' });
      const result = bidBreakdownReducer(state, action);

      expect(result.activeHubEstimateId).toBeNull();
    });
  });
});
