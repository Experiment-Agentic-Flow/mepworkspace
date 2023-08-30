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

  it('getFolders should return the folders', () => {
    const expectedFolders: FavoritesFolder[] = [{
      id: '1',
      hasItems: false,
      parentId: null,
      path: null,
      folderName: 'mechanicalfolder1'
    },
    {
      id: '2',
      hasItems: false,
      parentId: null,
      path: null,
      folderName: 'mechanicalfolder2'
    }];

    storeState.favoriteLists.folders = expectedFolders;

    const result = favoriteListsQuery.getFolders(storeState);

    expect(result).toEqual(expectedFolders);
  });

  it('getExpandedFolderKeys should return the expanded folder identifiers', () => {
    const expectedFolderKeys: string[] = ['1', '2'];

    storeState.favoriteLists.expandedFoldersKeys = expectedFolderKeys;

    const result = favoriteListsQuery.getExpandedFoldersKeys(storeState);

    expect(result).toEqual(expectedFolderKeys);
  });

  it('getSelectedFolder should return the selected folder identifier based on the active industry', () => {
    const expectedFolderId = '1';
    const activeIndustry = 'activeIndustry';
    const folders : FavoritesFolder[] = [{
      id: expectedFolderId,
      hasItems: false,
      parentId: null,
      path: null,
      folderName: 'mechanicalfolder1'
    },
    {
      id: '2',
      hasItems: false,
      parentId: null,
      path: null,
      folderName: 'mechanicalfolder2'
    }];

    storeState.favoriteLists.folders = folders;
    storeState.favoriteLists.activeIndustry = activeIndustry;
    storeState.favoriteLists.selectedFolders = {activeIndustry : expectedFolderId, 'anotherIndustry': '2' } as { [key: string]: string };

    const result = favoriteListsQuery.getSelectedFolder(storeState);

    expect(result).toEqual(folders[0]);
  });
});
