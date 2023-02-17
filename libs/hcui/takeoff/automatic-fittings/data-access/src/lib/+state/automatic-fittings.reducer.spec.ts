import * as AutomaticFittingsActions from './automatic-fittings.actions';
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

  describe('generateFittingsToggled', () => {
    it('should update the flag to indicate if automatic fitting generation is active', () => {
      const state = {
        ...initialState,
      };
      const result = reducer(state, AutomaticFittingsActions.generateFittingsToggled({ toggleValue: true }));

      expect(result.isFittingGenerationEnabled).toBeTruthy();
    });
  });
});
