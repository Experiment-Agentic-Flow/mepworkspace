import * as FavoriteListsActions from './favorite-lists.actions';
import { FavoriteListsState, reducer } from './favorite-lists.reducer';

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

  it('should clear state by using the initial state defined', () => {
    const state = Object.freeze({ ...initialState });

    const newState = reducer(state, FavoriteListsActions.clearState());
    expect(newState).toEqual({
      ...state,
      activeIndustry: initialState.activeIndustry,
    });
  });
});
