import * as ContentListActions from './content-list.actions';
import * as ContextActions from '../context/context.actions';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { ContentListState } from './content-list.reducer';
import { contentListReducer } from './content-list.reducer';

describe('ContentList Reducer', () => {
  let initialState: ContentListState;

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

      const newState = contentListReducer(state, ContentListActions.loadLists({ categories: ['Mechanical'] }));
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
      const newState = contentListReducer(state, ContentListActions.listSelected({ selectedList: expectedList }));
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
      const newState = contentListReducer(state, ContentListActions.listCollapsed({ listId: '1234' }));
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
      const newState = contentListReducer(state, ContentListActions.listCollapsed({ listId: expectedList.id }));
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

      const newState = contentListReducer(state, ContentListActions.listExpanded({ listId: '1234' }));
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
          hasChildren: true,
        },
        {
          id: '2345',
          description: 'test2',
        },
      ] as ContentList[];
      const state = Object.freeze({ ...initialState, selectedList: listsResponse[0], expandedListIds: ['1234'] });

      const newState = contentListReducer(
        state,
        ContentListActions.expandedListsLoadedSuccess({
          loadedLists: listsResponse,
        })
      );
      expect(newState).toEqual({
        ...state,
        lists: listsResponse,
        listsLoaded: true,
        selectedList: listsResponse[0],
        expandedListIds: ['1234'],
        isSpinnerVisible: false,
      });
    });

    it('should set selectedList and expandedListIds with values from contentListTreeStatesByCategory when loadLists action was dispatched', () => {
      const listsResponse = [
        {
          id: '1234',
          description: 'test1',
          hasChildren: true,
        },
        {
          id: '2345',
          description: 'test2',
        },
      ] as ContentList[];
      const state = Object.freeze({
        ...initialState,
        categories: ['Favorites', 'Electrical'],
        contentListTreeStatesByCategory: {
          'Favorites,Electrical': { selectedListId: '1234', expandedListIds: ['1234'] },
        },
      });

      const newState = contentListReducer(
        state,
        ContentListActions.expandedListsLoadedSuccess({
          loadedLists: listsResponse,
        })
      );
      expect(newState).toEqual({
        ...state,
        lists: listsResponse,
        listsLoaded: true,
        selectedList: listsResponse[0],
        expandedListIds: ['1234'],
        isSpinnerVisible: false,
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

      const newState = contentListReducer(
        state,
        ContentListActions.listsLoadedSuccess({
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

      const newState = contentListReducer(
        state,
        ContentListActions.listsLoadedSuccess({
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

      const newState = contentListReducer(state, ContentListActions.listsLoadedFailure());
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('listDeleted', () => {
    it('should set isSpinnerVisible to true', () => {
      const state = Object.freeze({ ...initialState });

      const newState = contentListReducer(state, ContentListActions.listDeleted({ listId: '1234' }));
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

      const newState = contentListReducer(state, ContentListActions.listDeletedSuccess({ listId: '1' }));
      expect(newState).toEqual({
        ...state,
        selectedList: undefined,
        isSpinnerVisible: true,
      });
    });

    it('should update the expandedListIds when the deleted list was expanded', () => {
      const lists = [
        {
          id: '1',
          description: 'test1',
          hasChildren: true,
        },
      ] as ContentList[];
      const state = Object.freeze({ ...initialState, lists: lists, expandedListIds: ['1'] });

      const newState = contentListReducer(state, ContentListActions.listDeletedSuccess({ listId: '1' }));
      expect(newState).toEqual({
        ...state,
        expandedListIds: [],
        isSpinnerVisible: true,
      });
    });

    it('should update the expandedListIds when the deleted list was expanded and has other expanded children', () => {
      const lists = [
        {
          id: '1',
          description: 'test1',
          hasChildren: true,
        },
        {
          id: '2',
          description: 'test2',
          parentId: '1',
          hasChildren: true,
        },
        {
          id: '3',
          description: 'test3',
          parentId: '2',
          hasChildren: false,
        },
      ] as ContentList[];
      const state = Object.freeze({ ...initialState, lists: lists, expandedListIds: ['1', '2'] });

      const newState = contentListReducer(state, ContentListActions.listDeletedSuccess({ listId: '1' }));
      expect(newState).toEqual({
        ...state,
        expandedListIds: [],
        isSpinnerVisible: true,
      });
    });

    it('should update the expandedListIds when the deleted list parent was expanded', () => {
      const lists = [
        {
          id: '1',
          description: 'test1',
          hasChildren: true,
        },
        {
          id: '2',
          description: 'test2',
          hasChildren: false,
          parentId: '1',
        },
      ] as ContentList[];
      const state = Object.freeze({ ...initialState, lists: lists, expandedListIds: ['1'] });

      const newState = contentListReducer(state, ContentListActions.listDeletedSuccess({ listId: '2' }));
      expect(newState).toEqual({
        ...state,
        expandedListIds: [],
        isSpinnerVisible: true,
      });
    });

    it('should update the expandedListIds when the deleted list parent was expanded and it has more than one children', () => {
      const lists = [
        {
          id: '1',
          description: 'test1',
          hasChildren: true,
        },
        {
          id: '2',
          description: 'test2',
          hasChildren: false,
          parentId: '1',
        },
        {
          id: '3',
          description: 'test3',
          hasChildren: false,
          parentId: '1',
        },
      ] as ContentList[];
      const state = Object.freeze({ ...initialState, lists: lists, expandedListIds: ['1'] });

      const newState = contentListReducer(state, ContentListActions.listDeletedSuccess({ listId: '2' }));
      expect(newState).toEqual({
        ...state,
        expandedListIds: ['1'],
        isSpinnerVisible: true,
      });
    });
  });

  describe('listDeletedFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState });

      const newState = contentListReducer(state, ContentListActions.listDeletedFailure());
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('listMoved', () => {
    it('should set isSpinnerVisible to true', () => {
      const state = Object.freeze({ ...initialState });

      const newState = contentListReducer(
        state,
        ContentListActions.listMoved({ sourceListId: '1234', destinationListId: '2345' })
      );
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: true,
      });
    });
  });

  describe('listMovedSuccess', () => {
    it('should update the expandedListIds when the moved list parent was expanded', () => {
      const lists = [
        {
          id: '1',
          description: 'test1',
          hasChildren: true,
        },
        {
          id: '2',
          description: 'test2',
          hasChildren: false,
          parentId: '1',
        },
      ] as ContentList[];
      const state = Object.freeze({ ...initialState, lists: lists, expandedListIds: ['1'] });

      const newState = contentListReducer(state, ContentListActions.listMovedSuccess({ listId: '2' }));
      expect(newState).toEqual({
        ...state,
        expandedListIds: [],
        isSpinnerVisible: true,
      });
    });

    it('should update the expandedListIds when the moved list parent was expanded and it has more than one children', () => {
      const lists = [
        {
          id: '1',
          description: 'test1',
          hasChildren: true,
        },
        {
          id: '2',
          description: 'test2',
          hasChildren: false,
          parentId: '1',
        },
        {
          id: '3',
          description: 'test3',
          hasChildren: false,
          parentId: '1',
        },
      ] as ContentList[];
      const state = Object.freeze({ ...initialState, lists: lists, expandedListIds: ['1'] });

      const newState = contentListReducer(state, ContentListActions.listMovedSuccess({ listId: '2' }));
      expect(newState).toEqual({
        ...state,
        expandedListIds: ['1'],
        isSpinnerVisible: true,
      });
    });
  });

  describe('listMovedFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState });

      const newState = contentListReducer(state, ContentListActions.listMovedFailure());
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('listMovedDuplicateNameFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState });

      const newState = contentListReducer(state, ContentListActions.listMovedDuplicateNameFailure());
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('listAdded', () => {
    it('should set isSpinnerVisible to true', () => {
      const state = Object.freeze({ ...initialState });

      const newState = contentListReducer(
        state,
        ContentListActions.listAdded({ categories: ['Electrical'], list: {} as ContentList })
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

      const newState = contentListReducer(
        state,
        ContentListActions.listAddedSuccess({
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

      const newState = contentListReducer(
        state,
        ContentListActions.listAddedSuccess({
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

      const newState = contentListReducer(
        state,
        ContentListActions.listAddedSuccess({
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

      const newState = contentListReducer(
        state,
        ContentListActions.listAddedSuccess({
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

      const newState = contentListReducer(
        state,
        ContentListActions.listRenamed({ listId: '1234', newDescription: 'test1' })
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

      const newState = contentListReducer(
        state,
        ContentListActions.listRenamedSuccess({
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

      const newState = contentListReducer(state, ContentListActions.listRenamedFailure());
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('listRenamedDuplicateNameFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState });

      const newState = contentListReducer(state, ContentListActions.listRenamedDuplicateNameFailure());
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('listAddedFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState });

      const newState = contentListReducer(state, ContentListActions.listAddedFailure());
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('listAddedDuplicateNameFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState });

      const newState = contentListReducer(state, ContentListActions.listAddedDuplicateNameFailure());
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('showSanitizedContent', () => {
    it('should reset expandable list ids', () => {
      const state = Object.freeze({ ...initialState, expandedListIds: ['id1', 'id2'] });

      const newState = contentListReducer(state, ContextActions.showSanitizedContent());
      expect(newState.expandedListIds).toEqual([]);
    });

    it('should reset contentListTreeStatesByCategory', () => {
      const state = Object.freeze({
        ...initialState,
        contentListTreeStatesByCategory: { list1: { selectedListId: 'id1', expandedListIds: ['id2'] } },
      });

      const newState = contentListReducer(state, ContextActions.showSanitizedContent());
      expect(newState.contentListTreeStatesByCategory).toEqual({});
    });

    it('should reset existing lists', () => {
      const state = Object.freeze({ ...initialState, lists: [{} as ContentList] });

      const newState = contentListReducer(state, ContextActions.showSanitizedContent());
      expect(newState.lists).toEqual([]);
    });

    it('should reset lists not loaded', () => {
      const state = Object.freeze({ ...initialState, listsLoaded: true });

      const newState = contentListReducer(state, ContextActions.showSanitizedContent());
      expect(newState.listsLoaded).toBeFalsy();
    });

    it('should show spinner', () => {
      const state = Object.freeze({ ...initialState, isSpinnerVisible: false });

      const newState = contentListReducer(state, ContextActions.showSanitizedContent());
      expect(newState.isSpinnerVisible).toBeTruthy();
    });

    it('should reset selected list', () => {
      const state = Object.freeze({ ...initialState, selectedList: {} as ContentList });

      const newState = contentListReducer(state, ContextActions.showSanitizedContent());
      expect(newState.selectedList).toBeUndefined();
    });
  });

  describe('sanitizedListsLoadedSuccess', () => {
    it('should append sanitized lists with existing sanitized lists', () => {
      const state = Object.freeze({
        ...initialState,
        lists: [
          {
            id: 'id1',
          } as ContentList,
        ],
      });

      const newState = contentListReducer(
        state,
        ContentListActions.sanitizedListsLoadedSuccess({ loadedLists: [{ id: 'id2' } as ContentList] })
      );
      expect(newState.lists).toEqual([{ id: 'id1' } as ContentList, { id: 'id2' } as ContentList]);
    });

    it('should set lists loaded as true', () => {
      const state = Object.freeze({ ...initialState, listsLoaded: false });

      const newState = contentListReducer(
        state,
        ContentListActions.sanitizedListsLoadedSuccess({ loadedLists: [{ id: 'id2' } as ContentList] })
      );
      expect(newState.listsLoaded).toBeTruthy();
    });

    it('should show spinner when first list of loaded lists has children', () => {
      const state = Object.freeze({ ...initialState });

      const newState = contentListReducer(
        state,
        ContentListActions.sanitizedListsLoadedSuccess({
          loadedLists: [{ id: 'id2', hasChildren: true } as ContentList],
        })
      );
      expect(newState.isSpinnerVisible).toBeTruthy();
    });

    it('should not show spinner when first list of loaded lists has not children', () => {
      const state = Object.freeze({ ...initialState, isSpinnerVisible: true });

      const newState = contentListReducer(
        state,
        ContentListActions.sanitizedListsLoadedSuccess({ loadedLists: [{ id: 'id2' } as ContentList] })
      );
      expect(newState.isSpinnerVisible).toBeFalsy();
    });

    it('should expand first list of loaded lists when first list has children', () => {
      const state = Object.freeze({ ...initialState, expandedListIds: [] });

      const newState = contentListReducer(
        state,
        ContentListActions.sanitizedListsLoadedSuccess({
          loadedLists: [{ id: 'id2', hasChildren: true } as ContentList],
        })
      );
      expect(newState.expandedListIds).toEqual(['id2']);
    });

    it('should select first list of loaded lists when first list has not children', () => {
      const state = Object.freeze({ ...initialState, expandedListIds: [] });

      const newState = contentListReducer(
        state,
        ContentListActions.sanitizedListsLoadedSuccess({
          loadedLists: [{ id: 'id2' } as ContentList],
        })
      );
      expect(newState.selectedList).toEqual({ id: 'id2' } as ContentList);
    });
  });

  describe('clearSanitizedView', () => {
    it('should reset expandable list ids, lists and selected list', () => {
      const state = Object.freeze({
        ...initialState,
        expandedListIds: ['id1', 'id2'],
        lists: [{} as ContentList],
        selectedList: {} as ContentList,
      });

      const newState = contentListReducer(state, ContextActions.clearSanitizedView());
      expect(newState.expandedListIds).toEqual([]);
      expect(newState.lists).toEqual([]);
      expect(newState.selectedList).toBeUndefined();
    });
  });

  describe('clearSanitizedViewSuccess', () => {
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

      const newState = contentListReducer(
        state,
        ContextActions.clearSanitizedViewSuccess({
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

      const newState = contentListReducer(
        state,
        ContextActions.clearSanitizedViewSuccess({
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

  describe('clearSanitizedViewFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const state = Object.freeze({ ...initialState });

      const newState = contentListReducer(state, ContextActions.clearSanitizedViewFailure());
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });
});
