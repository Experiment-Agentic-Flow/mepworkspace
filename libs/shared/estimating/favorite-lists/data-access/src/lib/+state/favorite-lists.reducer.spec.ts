import { FavoritesFolder } from '../models/favorites-folder';
import * as FavoriteListsActions from './favorite-lists.actions';
import { FavoriteListsState, clearFeatureState, reducer } from './favorite-lists.reducer';
import cloneDeep from 'lodash/cloneDeep';

describe('FavoriteLists Reducer', () => {
  let initialState: FavoriteListsState;

  beforeEach(() => {
    initialState = {
      activeIndustry: null,
      folders: [],
      expandedFoldersKeys : [],
      selectedFolders: {},
      isSpinnerVisible: false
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
      it(`should clear the state when clear state action ${clearAction.type} type is received`, () => {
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

  describe('loadFoldersSuccess', () => {
    it('should set loaded folders with the value received from action and put spinner on off', () => {
      initialState.folders = [];
      const state = Object.freeze({ ...initialState });

      const foldersToBeLoaded: FavoritesFolder[] = [
        {
          id: '7',
          parentId: null,
          hasItems: true,
          path: null,
          folderName: 'AlexMechParent',
        },
        {
          id: '71',
          parentId: '7',
          hasItems: false,
          path: null,
          folderName: 'AlexMechChild1',
        }
      ];
      const newState = reducer(state, FavoriteListsActions.loadFoldersSuccess({loadedFolders: foldersToBeLoaded}));
      expect(newState).toEqual({
        ...state,
        folders: foldersToBeLoaded,
        isSpinnerVisible: false
      });
    });
  });

  describe('loadFoldersFailure', () => {
    it('should not set any folders and should put spinner on off', () => {
      initialState.isSpinnerVisible = true;
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, FavoriteListsActions.loadFoldersFailure({error: 'error'}));
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false
      });
    });
  });

  describe('addExpandedFolderKey', () =>  {
    it('should add the folder key under expandedFolderKeys and should set isSpinnerVisible on true', () => {
      initialState.expandedFoldersKeys = ['y'];
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, FavoriteListsActions.addExpandedFolderKey({folderKey: 'x'}));
      expect(newState).toEqual({
        ...state,
        expandedFoldersKeys: ['y', 'x'],
        isSpinnerVisible: true
      });
    })
  });

  describe('removeExpandedFolderKey', () => {
    it('should remove expanded folder key and also remove child when the parent is the key', () => {
      initialState.expandedFoldersKeys = ['1', '2'];
      const expectedExpandedFoldersKeys = [];
      const initialFolders = [
        { id: '1', path: 'Folder1', parentId: '0' },
        { id: '2', path: 'Folder2', parentId: '1' },
        { id: '3', path: 'Folder3', parentId: '1' },
        { id: '4', path: 'Folder4', parentId: '2' },
      ] as FavoritesFolder[];
      initialState.folders = initialFolders;
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, FavoriteListsActions.removeExpandedFolderKey({ folderKey: '1' }));
      expect(newState).toEqual({ ...state, expandedFoldersKeys: expectedExpandedFoldersKeys });
    });
  });

  describe('selectFolder', () => {
    it('should add the selected folder to selectedFolders with a new key', () => {
      const selectedFolder = { id: '123456', path: 'Folder1' } as FavoritesFolder;
      const expectedSelectedFolders = { 'Mechanical': '123456', '2587': '75321' } as { [key: string]: string };
      initialState.selectedFolders = { '2587': '75321' } as { [key: string]: string };
      const state = Object.freeze({ ...initialState });
      const selectFolderItemsAction = FavoriteListsActions.selectFolder({
        selectedFolder: selectedFolder,
        activeIndustry: 'Mechanical',
      });
  
      const newState = reducer(state, selectFolderItemsAction);
      expect(newState).toEqual({ ...state, selectedFolders: expectedSelectedFolders });
    });
  
    it('should keep consistency to selectedFolders when the key already exists', () => {
      const selectedFolder = { id: '11', path: 'Folder1' } as FavoritesFolder;
      const expectedSelectedFolders = { 'Mechanical': '11', '2587': '75321' } as { [key: string]: string };
      initialState.selectedFolders = { 'Mechanical': '123456', '2587': '75321' } as { [key: string]: string };
      const state = Object.freeze({ ...initialState });
      const selectFolderItemsAction = FavoriteListsActions.selectFolder({
        selectedFolder: selectedFolder,
        activeIndustry: 'Mechanical',
      });
    });
  });

});
