import * as AutomaticFittingsActions from './automatic-fittings.actions';
import * as AutomaticFittingsToggleActions from './automatic-fittings-toggle/automatic-fittings-toggle.actions';
import { AutomaticFittingsState, reducer, initialState } from './automatic-fittings.reducer';

describe('AutomaticFittings Reducer', () => {
  it('should set the nodeSolverResults in state when setNodeSolverResults is executed', () => {
    const nodeSolverResults = <any>[{ connectorId: '1234', bendAngle: 90 }];
    const state = {
      ...initialState,
      nodeSolverResults: [],
    };

    const action = AutomaticFittingsActions.setNodeSolverResults({ nodeSolverResults });
    const result: AutomaticFittingsState = reducer(state, action);

    expect(result.nodeSolverResults).toEqual([nodeSolverResults]);
  });

  it('should clear the nodeResponse', () => {
    const action = AutomaticFittingsActions.clearNodes();
    const nodeSolverResults = <any>[{ connectorId: '1234', bendAngle: 90 }];
    const newState = {
      ...initialState,
      nodeSolverResults: [nodeSolverResults],
    };

    const result: AutomaticFittingsState = reducer(newState, action);

    expect(result.nodeSolverResults).toEqual([]);
  });

  describe('generateFittingsToggleInit', () => {
    [
      { currentValue: undefined, expectedValue: true },
      { currentValue: false, expectedValue: false },
      { currentValue: true, expectedValue: true },
    ].forEach((testCase) => {
      it('should ONLY update the flag to be enabled when the toggle has not previously been set', () => {
        const state = {
          ...initialState,
          isFittingGenerationEnabled: testCase.currentValue,
        };
        const result = reducer(state, AutomaticFittingsToggleActions.generateFittingsToggleInit());

        expect(result.isFittingGenerationEnabled).toEqual(testCase.expectedValue);
      });
    });
  });

  describe('generateFittingsToggled', () => {
    [
      { currentValue: true, expectedValue: false },
      { currentValue: false, expectedValue: true },
      { currentValue: undefined, expectedValue: true },
    ].forEach((testCase) => {
      it('should toggle the flag to be the opposite of the current value', () => {
        const state = {
          ...initialState,
          isFittingGenerationEnabled: testCase.currentValue,
        };
        const result = reducer(state, AutomaticFittingsToggleActions.generateFittingsToggled());

        expect(result.isFittingGenerationEnabled).toEqual(testCase.expectedValue);
      });
    });
  });
});
