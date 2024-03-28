import * as ContentListManagementActions from './content-list-management.actions';
import { ContentListManagementState, clearFeatureState, reducer } from './content-list-management.reducer';
import cloneDeep from 'lodash/cloneDeep';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';

describe('ContentListManagement Reducer', () => {
  let initialState: ContentListManagementState;

  beforeEach(() => {
    initialState = {
      lists: [],
      selectedList: undefined,
      expandedListIds: [],
      listsLoaded: false,
      categories: [],
      isSpinnerVisible: false,
      isAddItemSpinnerVisible: false,
      contentListTreeStatesByCategory: {},
    };
  });

  describe('loadLists', () => {
    it('should set categories with received value from action and contentListTreeStatesByCategory', () => {
      initialState.categories = ['Favorites', 'Electrical'];
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, ContentListManagementActions.loadLists({ categories: ['Mechanical'] }));
      expect(newState).toEqual({
        ...state,
        categories: ['Mechanical'],
        listsLoaded: false,
        isSpinnerVisible: true,
        contentListTreeStatesByCategory: { 'Favorites,Electrical': { selectedListId: undefined, expandedListIds: [] } },
      });
    });
  });

  describe('listSelected', () => {
    it('should set selectedList with received value from action', () => {
      initialState.selectedList = { id: '1234', description: 'test1' } as ContentList;
      const state = Object.freeze({ ...initialState });

      const expectedList = { id: '2345', description: 'test2' } as ContentList;
      const newState = reducer(state, ContentListManagementActions.listSelected({ selectedList: expectedList }));
      expect(newState).toEqual({
        ...state,
        selectedList: expectedList,
      });
    });
  });

  describe('listCollapsed', () => {
    it('should remove expanded lists', () => {
      initialState.lists = [
        { id: '1234', description: 'test1', hasChildren: true } as ContentList,
        { id: '2345', description: 'test2', parentId: '1234' } as ContentList,
      ];
      initialState.selectedList = { id: '1234', description: 'test1' } as ContentList;
      initialState.expandedListIds = ['1234'];
      const state = Object.freeze({ ...initialState });

      const expectedList = { id: '1234', description: 'test1', hasChildren: true } as ContentList;
      const newState = reducer(state, ContentListManagementActions.listCollapsed({ listId: '1234' }));
      expect(newState).toEqual({
        ...state,
        lists: [expectedList],
        expandedListIds: [],
      });
    });

    it('should remove expanded lists and set selectedList with the collapsed list from the action', () => {
      initialState.lists = [
        { id: '1234', description: 'test1', hasChildren: true } as ContentList,
        { id: '2345', description: 'test2', parentId: '1234' } as ContentList,
      ];
      initialState.selectedList = { id: '2345', description: 'test2', parentId: '1234' } as ContentList;
      initialState.expandedListIds = ['1234'];
      const state = Object.freeze({ ...initialState });

      const expectedList = { id: '1234', description: 'test1', hasChildren: true } as ContentList;
      const newState = reducer(state, ContentListManagementActions.listCollapsed({ listId: expectedList.id }));
      expect(newState).toEqual({
        ...state,
        lists: [expectedList],
        expandedListIds: [],
        selectedList: expectedList,
      });
    });
  });

  describe('listExpanded', () => {
    it('should set isSpinnerVisible to true and should add to expandedListIds the listId from the action', () => {
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, ContentListManagementActions.listExpanded({ listId: '1234' }));
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: true,
        expandedListIds: ['1234'],
      });
    });
  });

  describe('expandedListsLoadedSuccess', () => {
    it('should set lists with received value from action', () => {
      const listsResponse = [
        {
          id: '1234',
          description: 'test1',
        },
        {
          id: '2345',
          description: 'test2',
        },
      ] as ContentList[];
      const state = Object.freeze({ ...initialState });

      const newState = reducer(
        state,
        ContentListManagementActions.expandedListsLoadedSuccess({
          loadedLists: listsResponse,
        })
      );
      expect(newState).toEqual({
        ...state,
        lists: listsResponse,
        listsLoaded: true,
        isSpinnerVisible: false,
      });
    });

    it('should add lists to existing lists', () => {
      const listsResponse = [
        {
          id: '1234',
          description: 'test1',
        },
        {
          id: '2345',
          description: 'test2',
        },
      ] as ContentList[];
      const state = Object.freeze({
        ...initialState,
        listsLoaded: true,
        lists: [{ id: '3456', description: 'test3' }] as ContentList[],
        categories: ['Favorites', 'Electrical'],
        contentListTreeStatesByCategory: {
          'Favorites,Electrical': { selectedListId: '3456', expandedListIds: ['3456'] },
        },
      });

      const newState = reducer(
        state,
        ContentListManagementActions.expandedListsLoadedSuccess({
          loadedLists: listsResponse,
        })
      );
      expect(newState).toEqual({
        ...state,
        lists: [...state.lists, ...listsResponse],
        isSpinnerVisible: false,
        selectedList: { id: '3456', description: 'test3' } as ContentList,
        expandedListIds: ['3456'],
      });
    });
  });

  describe('listsLoadedSuccess', () => {
    it('should set lists with received value from action', () => {
      const listsResponse = [
        {
          id: '1234',
          description: 'test1',
        },
        {
          id: '2345',
          description: 'test2',
        },
      ] as ContentList[];
      const state = Object.freeze({ ...initialState });

      const newState = reducer(
        state,
        ContentListManagementActions.listsLoadedSuccess({
          loadedLists: listsResponse,
        })
      );
      expect(newState).toEqual({
        ...state,
        lists: listsResponse,
        listsLoaded: true,
        isSpinnerVisible: false,
      });
    });

    it('should add lists to existing lists', () => {
      const listsResponse = [
        {
          id: '1234',
          description: 'test1',
        },
        {
          id: '2345',
          description: 'test2',
        },
      ] as ContentList[];
      const state = Object.freeze({
        ...initialState,
        listsLoaded: true,
        lists: [{ id: '3456', description: 'test3' }] as ContentList[],
      });

      const newState = reducer(
        state,
        ContentListManagementActions.listsLoadedSuccess({
          loadedLists: listsResponse,
        })
      );
      expect(newState).toEqual({
        ...state,
        lists: [...state.lists, ...listsResponse],
        isSpinnerVisible: false,
      });
    });
  });

  describe('listsLoadedFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, ContentListManagementActions.listsLoadedFailure());
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('listDeleted', () => {
    it('should set isSpinnerVisible to true', () => {
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, ContentListManagementActions.listDeleted({ listId: '1234' }));
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: true,
      });
    });
  });

  describe('listDeletedSuccess', () => {
    it('should clear the selectedList when the selectedList is deleted', () => {
      const lists = [
        {
          id: '1',
          description: 'test1',
          hasChildren: false,
        },
      ] as ContentList[];
      const state = Object.freeze({ ...initialState, lists: lists, selectedList: lists[0] });

      const newState = reducer(state, ContentListManagementActions.listDeletedSuccess());
      expect(newState).toEqual({
        ...state,
        selectedList: undefined,
        isSpinnerVisible: false,
      });
    });
  });

  describe('listDeletedFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, ContentListManagementActions.listDeletedFailure());
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('listMoved', () => {
    it('should set isSpinnerVisible to true', () => {
      const state = Object.freeze({ ...initialState });

      const newState = reducer(
        state,
        ContentListManagementActions.listMoved({ sourceListId: '1234', destinationListId: '2345' })
      );
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: true,
      });
    });
  });

  describe('listMovedFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, ContentListManagementActions.listMovedFailure());
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('listMovedDuplicateNameFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, ContentListManagementActions.listMovedDuplicateNameFailure());
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('listsReloadedSuccess', () => {
    it('should set lists with received value from action', () => {
      const listsResponse = [
        {
          id: '1234',
          description: 'test1',
        },
        {
          id: '2345',
          description: 'test2',
        },
      ] as ContentList[];
      const state = Object.freeze({ ...initialState });

      const newState = reducer(
        state,
        ContentListManagementActions.listsReloadedSuccess({
          loadedLists: listsResponse,
        })
      );
      expect(newState).toEqual({
        ...state,
        lists: listsResponse,
        isSpinnerVisible: false,
      });
    });
  });

  describe('listsReloadedFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, ContentListManagementActions.listsReloadedFailure());
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('listAdded', () => {
    it('should set isSpinnerVisible to true', () => {
      const state = Object.freeze({ ...initialState });

      const newState = reducer(
        state,
        ContentListManagementActions.listAdded({ categories: ['Electrical'], list: {} as ContentList })
      );
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: true,
      });
    });
  });

  describe('listAddedSuccess', () => {
    it('should add list to lists if parent list is expanded', () => {
      const existingLists = [
        {
          id: '1234',
          description: 'test1',
          hasChildren: true,
        },
      ] as ContentList[];
      const list = {
        id: '2345',
        description: 'test2',
        parentId: '1234',
      } as ContentList;
      const state = Object.freeze({ ...initialState, lists: existingLists, expandedListIds: ['1234'] });

      const newState = reducer(
        state,
        ContentListManagementActions.listAddedSuccess({
          list: list,
        })
      );

      expect(newState).toEqual({
        ...state,
        lists: [...existingLists, list],
        isSpinnerVisible: false,
      });
    });

    it('should add list to lists if is root level', () => {
      const list = {
        id: '2345',
        description: 'test2',
        parentId: null,
      } as ContentList;
      const state = Object.freeze({ ...initialState, lists: [] });

      const newState = reducer(
        state,
        ContentListManagementActions.listAddedSuccess({
          list: list,
        })
      );

      expect(newState).toEqual({
        ...state,
        lists: [list],
        isSpinnerVisible: false,
      });
    });

    it('should not add the new list to existing lists if parent list is not expanded', () => {
      const existingLists = [
        {
          id: '1234',
          description: 'test1',
          hasChildren: true,
        },
      ] as ContentList[];
      const list = {
        id: '2345',
        description: 'test2',
        parentId: '1234',
      } as ContentList;
      const state = Object.freeze({ ...initialState, lists: existingLists });

      const newState = reducer(
        state,
        ContentListManagementActions.listAddedSuccess({
          list: list,
        })
      );

      expect(newState).toEqual({
        ...state,
        lists: existingLists,
        isSpinnerVisible: false,
      });
    });

    it('should set hasChildren to true for parent list', () => {
      const list = {
        id: '1234',
        description: 'test1',
        parentId: '2345',
      } as ContentList;
      const parentList = {
        id: '2345',
        description: 'test2',
        hasChildren: false,
      } as ContentList;
      const state = Object.freeze({ ...initialState, lists: [parentList], expandedListIds: ['2345'] });

      const newState = reducer(
        state,
        ContentListManagementActions.listAddedSuccess({
          list: list,
        })
      );
      expect(newState).toEqual({
        ...state,
        lists: [{ ...parentList, hasChildren: true }, list],
        isSpinnerVisible: false,
      });
    });
  });

  describe('listRenamed', () => {
    it('should set isSpinnerVisible to true', () => {
      const state = Object.freeze({ ...initialState });

      const newState = reducer(
        state,
        ContentListManagementActions.listRenamed({ listId: '1234', newDescription: 'test1' })
      );
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: true,
      });
    });
  });

  describe('listRenamedSuccess', () => {
    it('should update list description and selectedList description', () => {
      const list = {
        id: '1234',
        description: 'test1',
      } as ContentList;
      const state = Object.freeze({ ...initialState, lists: [list] });

      const newState = reducer(
        state,
        ContentListManagementActions.listRenamedSuccess({
          listId: list.id,
          newDescription: 'test2',
        })
      );
      expect(newState).toEqual({
        ...state,
        lists: [{ ...list, description: 'test2' }],
        selectedList: { ...list, description: 'test2' },
        isSpinnerVisible: false,
      });
    });
  });

  describe('listRenamedFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, ContentListManagementActions.listRenamedFailure());
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('listRenamedDuplicateNameFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, ContentListManagementActions.listRenamedDuplicateNameFailure());
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('listAddedFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, ContentListManagementActions.listAddedFailure());
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('listAddedDuplicateNameFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, ContentListManagementActions.listAddedDuplicateNameFailure());
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('itemSelectedToAdd', () => {
    it('should set isAddItemSpinnerVisible to true', () => {
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, ContentListManagementActions.itemSelectedToAdd({} as any));
      expect(newState).toEqual({
        ...state,
        isAddItemSpinnerVisible: true,
      });
    });
  });

  describe('itemResolveFailure', () => {
    it('should set isAddItemSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState, isAddItemSpinnerVisible: true });

      const newState = reducer(state, ContentListManagementActions.itemResolveFailure());
      expect(newState).toEqual({
        ...state,
        isAddItemSpinnerVisible: false,
      });
    });
  });

  describe('itemAddedToListSuccess', () => {
    it('should set isAddItemSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState, isAddItemSpinnerVisible: true });

      const newState = reducer(state, ContentListManagementActions.itemAddedToListSuccess({} as any));
      expect(newState).toEqual({
        ...state,
        isAddItemSpinnerVisible: false,
      });
    });
  });

  describe('itemAddedToListFailure', () => {
    it('should set isAddItemSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState, isAddItemSpinnerVisible: true });

      const newState = reducer(state, ContentListManagementActions.itemAddedToListFailure());
      expect(newState).toEqual({
        ...state,
        isAddItemSpinnerVisible: false,
      });
    });
  });

  describe('Metareducer clearState', () => {
    [ContentListManagementActions.clearState].forEach((clearAction) => {
      it(`should clear the state when clear state action ${clearAction.type} type is received`, () => {
        const populatedState = cloneDeep(initialState);
        populatedState.categories = ['Electrical'];
        const favoritesReducer = clearFeatureState(reducer);
        const reducedState = favoritesReducer(populatedState, clearAction);

        expect(reducedState).toEqual(initialState);
      });
    });

    it('should NOT clear the state when a regular action is received', () => {
      const populatedState = cloneDeep(initialState);
      populatedState.categories = ['Electrical'];
      const favoritesReducer = clearFeatureState(reducer);
      const reducedState = favoritesReducer(populatedState, { type: 'action' });

      expect(reducedState).toEqual(populatedState);
    });
  });
});
