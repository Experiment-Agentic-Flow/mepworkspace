import { initialState, searchReducer } from '@hcworkspace/vendorweb3d/search/data-access';
import { Action } from '@ngrx/store';
import * as searchActions from './search.actions';

describe('Search Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = searchReducer({ nodes: [],     toggleTreeView: true,
      selectedSchedulePath: 'ABB\\Pressure', }, action);
    expect(result).toStrictEqual(initialState);
  });

  it('should handle loadNodesSuccess action', () => {
    const nodes = [{ name: 'ABB', folders: [], schedules: null }];
    const action = searchActions.loadNodesSuccess({ nodes });
    const state = searchReducer(initialState, action);
    expect(state.nodes).toEqual(nodes);
  });
});
