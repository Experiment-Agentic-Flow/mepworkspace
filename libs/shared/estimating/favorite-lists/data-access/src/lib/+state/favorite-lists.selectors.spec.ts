import { FavoritesFolder } from '../models/favorites-folder';
import { FavoriteListsPartialState, initialState } from './favorite-lists.reducer';
import { favoriteListsQuery } from './favorite-lists.selectors';

describe('FavoriteLists Selectors', () => {
  let storeState: FavoriteListsPartialState;

  beforeEach(() => {
    storeState = {
      favoriteLists: { ...initialState },
    };
  });

  it("getActiveIndustry should return the 'activeIndustry'", () => {
    const expectedItem = 'Electrical';
    storeState.favoriteLists.activeIndustry = expectedItem;

    const result = favoriteListsQuery.getActiveIndustry(storeState);

    expect(result).toEqual(expectedItem);
  });
  
});
