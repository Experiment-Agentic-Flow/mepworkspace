import * as ContentListManagementActions from './content-list-management.actions';
import { ContentListManagementState, clearFeatureState, reducer } from './content-list-management.reducer';
import cloneDeep from 'lodash/cloneDeep';
import { ContentList, ListItem } from '@hcworkspace/shared/content/list-management/model';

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
      const list = {
        id: '1',
        description: 'test1',
        hasChildren: false,
      } as ContentList;
      const state = Object.freeze({ ...initialState, lists: [list], selectedList: list });

      const newState = reducer(
        state,
        ContentListManagementActions.listDeletedSuccess({
          listId: list.id,
        })
      );
      expect(newState).toEqual({
        ...state,
        selectedList: undefined,
        lists: [],
      });
    });

    it('should remove list from lists', () => {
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
        },
      ] as ContentList[];
      const state = Object.freeze({ ...initialState, lists: lists });

      const newState = reducer(
        state,
        ContentListManagementActions.listDeletedSuccess({
          listId: lists[1].id,
        })
      );
      expect(newState).toEqual({
        ...state,
        lists: [lists[0]],
      });
    });

    it('should set hasChildren to false for parent list if he does not have other children', () => {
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
          hasChildren: false,
        },
      ] as ContentList[];
      const state = Object.freeze({ ...initialState, lists: lists });

      const newState = reducer(
        state,
        ContentListManagementActions.listDeletedSuccess({
          listId: lists[1].id,
        })
      );
      expect(newState).toEqual({
        ...state,
        lists: [{ ...lists[0], hasChildren: false }],
      });
    });

    it('should remove all descendants of deleted list', () => {
      const lists = [
        {
          id: '1',
          description: 'Root',
          hasChildren: true,
        },
        {
          id: '2',
          description: 'Child1',
          parentId: '1',
          hasChildren: true,
        },
        {
          id: '3',
          description: 'Child2',
          parentId: '1',
          hasChildren: false,
        },
        {
          id: '4',
          description: 'GrandChild1',
          parentId: '2',
          hasChildren: false,
        },
        {
          id: '5',
          description: 'GrandChild2',
          parentId: '2',
          hasChildren: false,
        },
        {
          id: '6',
          description: 'Root1',
          hasChildren: false,
        },
      ] as ContentList[];

      const state = Object.freeze({ ...initialState, lists: lists });

      const newState = reducer(
        state,
        ContentListManagementActions.listDeletedSuccess({
          listId: lists[0].id,
        })
      );
      expect(newState).toEqual({
        ...state,
        lists: [{ ...lists[5] }],
      });
    });
  });

  describe('itemsLoadedSuccess', () => {
    it('should set items with received value from action', () => {
      const itemsResponse = [
        {
          id: '1234',
        },
      ] as ListItem[];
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
