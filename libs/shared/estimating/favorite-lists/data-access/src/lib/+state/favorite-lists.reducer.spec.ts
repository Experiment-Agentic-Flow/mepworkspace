import * as FavoriteListsActions from './favorite-lists.actions';
import { FavoriteListsState, reducer } from './favorite-lists.reducer';

describe('FavoriteLists Reducer', () => {
  let initialState: FavoriteListsState;

  beforeEach(() => {
    initialState = {
      activeIndustry: undefined,
    };
  });

  describe('setActiveIndustry', () => {
    it('should set setActiveIndustry with received value from action', () => {
      initialState.activeIndustry = 'Electrical';
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, FavoriteListsActions.setActiveIndustry({ industry: 'Mechanical' }));
      expect(newState).toEqual({
        ...state,
        activeIndustry: 'Mechanical',
      });
    });
  });
});

