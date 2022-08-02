import * as AutomaticFittingsActions from './automatic-fittings.actions';
import { AutomaticFittingsState, reducer, initialState } from './automatic-fittings.reducer';

describe('AutomaticFittings Reducer', () => {
  it('should set the nodeResponse in state when setNodeResponse is executed', () => {
    const nodeResponse = <any>[{ connectorId: '1234', bendAngle: 90 }];
    const state = {
      ...initialState,
      nodeResponse: [],
    };

    const action = AutomaticFittingsActions.setNodeResponse({ nodeResponse });
    const result: AutomaticFittingsState = reducer(state, action);

    expect(result.nodeResponse).toEqual([nodeResponse]);
  });

  it('should clear the nodeResponse', () => {
    const action = AutomaticFittingsActions.clearNodes();
    const nodeResponse = <any>[{ connectorId: '1234', bendAngle: 90 }];
    const newState = {
      ...initialState,
      nodeResponse: [nodeResponse],
    };

    const result: AutomaticFittingsState = reducer(newState, action);

    expect(result.nodeResponse).toEqual([]);
  });
});
