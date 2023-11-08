import * as ContentListManagementActions from './content-list-management.actions';
import { ContentListManagementState, clearFeatureState, reducer } from './content-list-management.reducer';
import cloneDeep from 'lodash/cloneDeep';
import { ContentList, ContentListItem } from '@hcworkspace/shared/content/list-management/model';

describe('ContentListManagement Reducer', () => {
  let initialState: ContentListManagementState;

  beforeEach(() => {
    initialState = {
      lists: [],
      selectedList: undefined,
      listsLoaded: false,
      categories: [],
      items: [],
      itemsLoaded: false,
      isSpinnerVisible: false,
    };
  });

  describe('categoriesUpdated', () => {
    it('should set categories with received value from action', () => {
      initialState.categories = ['Electrical'];
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, ContentListManagementActions.categoriesUpdated({ categories: ['Mechanical'] }));
      expect(newState).toEqual({
        ...state,
        categories: ['Mechanical'],
        listsLoaded: false,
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
        itemsLoaded: false,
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
      });
    });
  });

  describe('listDeletedSuccess', () => {
    it('should set selectedList to undefined if selectedList is deleted', () => {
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

  describe('itemsLoadedSuccess', () => {
    it('should set items with received value from action', () => {
      const itemsResponse = [
        {
          id: '1234',
        },
      ] as ContentListItem[];
      const state = Object.freeze({ ...initialState });

      const newState = reducer(
        state,
        ContentListManagementActions.itemsLoadedSuccess({
          loadedItems: itemsResponse,
        })
      );
      expect(newState).toEqual({
        ...state,
        items: itemsResponse,
        itemsLoaded: true,
      });
    });
  });

  describe('listAddedSuccess', () => {
    it('should add list to lists', () => {
      const list = {
        id: '1234',
        description: 'test1',
      } as ContentList;
      const state = Object.freeze({ ...initialState });

      const newState = reducer(
        state,
        ContentListManagementActions.listAddedSuccess({
          list: list,
        })
      );
      expect(newState).toEqual({
        ...state,
        lists: [list],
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
      const state = Object.freeze({ ...initialState, lists: [parentList] });

      const newState = reducer(
        state,
        ContentListManagementActions.listAddedSuccess({
          list: list,
        })
      );
      expect(newState).toEqual({
        ...state,
        lists: [{ ...parentList, hasChildren: true }, list],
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
