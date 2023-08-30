import { Action, ActionReducer, INIT, createReducer, on } from '@ngrx/store';
import * as FavoriteListsActions from './favorite-lists.actions';
import { FavoritesFolder } from '../models/favorites-folder';

export const FAVORITE_LISTS_FEATURE_KEY = 'favoriteLists';

export interface FavoriteListsState {
  activeIndustry: string;
  folders : FavoritesFolder[];
  expandedFoldersKeys: string[];
  selectedFolders: { [key: string]: string };
  isSpinnerVisible: boolean
}

export interface FavoriteListsPartialState {
  readonly [FAVORITE_LISTS_FEATURE_KEY]: FavoriteListsState;
}

export const initialState: FavoriteListsState = {
  activeIndustry: null,
  folders: [],
  expandedFoldersKeys : [],
  selectedFolders: {},
  isSpinnerVisible: false
};

const favoriteListsReducer = createReducer(
  initialState,
  on(FavoriteListsActions.industrySelected, (state, action) => ({
    ...state,
    activeIndustry: action.industry,
  })),
  on(FavoriteListsActions.loadFoldersSuccess, (state, action) => ({
    ...state,
    folders: action.loadedFolders,
    isSpinnerVisible: false,
  })),
  on(FavoriteListsActions.loadFoldersFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(FavoriteListsActions.addExpandedFolderKey, (state, action) => {
    return {
      ...state,
      expandedFoldersKeys: [action.folderKey, ...state.expandedFoldersKeys],
      isSpinnerVisible: true,
    };
  }),
  on(FavoriteListsActions.removeExpandedFolderKey, (state, action) => {
    const index = state.expandedFoldersKeys.findIndex((key) => key === action.folderKey);
    const oldExpandedFoldersKeys = [...state.expandedFoldersKeys];
    oldExpandedFoldersKeys.splice(index, 1);
    updateExpandedFoldersKeys(action.folderKey, state.folders, oldExpandedFoldersKeys);

    return {
      ...state,
      expandedFoldersKeys: oldExpandedFoldersKeys,
    };
  }),
  on(FavoriteListsActions.selectFolder, (state, action) => {
    let selectedFolders = { ...state.selectedFolders };
    selectedFolders[action.activeIndustry] = action.selectedFolder.id;

    return {
      ...state,
      selectedFolders,
    };
  }),
);

function updateExpandedFoldersKeys(folderId: string, folders: FavoritesFolder[], oldExpandedFoldersKeys: string[]) {
  const childrenFolders = getChildren(folderId, folders);

  childrenFolders.forEach((childFolder) => {
    let index = oldExpandedFoldersKeys.findIndex((item) => item === childFolder.id);
    if (index > -1) {
      oldExpandedFoldersKeys.splice(index, 1);
    }
    return updateExpandedFoldersKeys(childFolder.id, folders, oldExpandedFoldersKeys);
  });
}

function getChildren(folderId: string, folders: FavoritesFolder[]): FavoritesFolder[] {
  const children = folders.filter((obj) => {
    return obj.parentId === folderId;
  });
  return children;
}

export function reducer(state: FavoriteListsState | undefined, action: Action) {
  return favoriteListsReducer(state, action);
}

const clearStateActionTypes = [
  FavoriteListsActions.clearState.type,
] as string[];
export const clearFeatureState = <T>(reducer: ActionReducer<T, Action>) => {
  return (state: T, action: Action) => {
    if (clearStateActionTypes.includes(action?.type)) {
      return reducer(undefined, { type: INIT });
    }
    return reducer(state, action);
  };
};
