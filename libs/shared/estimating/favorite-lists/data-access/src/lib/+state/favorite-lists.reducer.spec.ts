import * as FavoriteListsActions from './favorite-lists.actions';
import { FavoriteListsState, clearFeatureState, reducer } from './favorite-lists.reducer';
import cloneDeep from 'lodash/cloneDeep';

describe('FavoriteLists Reducer', () => {
  let initialState: FavoriteListsState;

  beforeEach(() => {
    initialState = {
      activeIndustry: null,
    };
  });

  describe('industrySelected', () => {
    it('should set activeIndustry with received value from action', () => {
      initialState.activeIndustry = 'Electrical';
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, FavoriteListsActions.industrySelected({ industry: 'Mechanical' }));
      expect(newState).toEqual({
        ...state,
        activeIndustry: 'Mechanical',
      });
    });
  });

  describe('Metareducer clearState', () => {
    [
      FavoriteListsActions.clearState,
    ].forEach((clearAction) => {
      fit(`should clear the state when clear state action ${clearAction.type} type is received`, () => {
        const populatedState = cloneDeep(initialState);
        populatedState.activeIndustry = 'Electrical';
        const favoritesReducer = clearFeatureState(reducer);
        const reducedState = favoritesReducer(populatedState, clearAction);

        expect(reducedState).toEqual(initialState);
      });
    });

    it('should NOT clear the state when a regular action is received', () => {
      const populatedState = cloneDeep(initialState);
      populatedState.activeIndustry = 'Electrical';
      const favoritesReducer = clearFeatureState(reducer);
      const reducedState = favoritesReducer(populatedState, { type: 'action' });

      expect(reducedState).toEqual(populatedState);
    });
  });
});
