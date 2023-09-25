import * as ContentListManagementActions from './content-list-management.actions';
import { ContentListManagementState, clearFeatureState, reducer } from './content-list-management.reducer';
import cloneDeep from 'lodash/cloneDeep';
import { ContentList, ListItem } from '@hcworkspace/shared/content/list-management/model';

describe('ContentListManagement Reducer', () => {
  let initialState: ContentListManagementState;

  beforeEach(() => {
    initialState = {
      contentLists: [],
      selectedContentList: undefined,
      contentListsLoaded: false,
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
        contentListsLoaded: false,
      });
    });
  });

  describe('selectedContentListUpdated', () => {
    it('should set selectedContentList with received value from action', () => {
      initialState.selectedContentList = { id: '1234', description: 'test1' } as ContentList;
      const state = Object.freeze({ ...initialState });

      const expectedContentList = { id: '2345', description: 'test2' } as ContentList;
      const newState = reducer(
        state,
        ContentListManagementActions.selectedContentListUpdated({ selectedContentList: expectedContentList })
      );
      expect(newState).toEqual({
        ...state,
        selectedContentList: expectedContentList,
        itemsLoaded: false,
      });
    });
  });

  describe('loadRootContentListsSuccess', () => {
    it('should set contentLists with received value from action', () => {
      const contentListsResponse = [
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
        ContentListManagementActions.loadRootContentListsSuccess({
          loadedContentLists: contentListsResponse,
        })
      );
      expect(newState).toEqual({
        ...state,
        contentLists: contentListsResponse,
        contentListsLoaded: true,
      });
    });
  });

  describe('loadContentSubListsSuccess', () => {
    it('should add contentLists to existing contentLists', () => {
      const contentListsResponse = [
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
        contentLists: [{ id: '3456', description: 'test3' }] as ContentList[],
      });

      const newState = reducer(
        state,
        ContentListManagementActions.loadContentSubListsSuccess({
          loadedContentLists: contentListsResponse,
        })
      );
      expect(newState).toEqual({
        ...state,
        contentLists: [...state.contentLists, ...contentListsResponse],
        contentListsLoaded: true,
      });
    });
  });

  describe('loadItemsSuccess', () => {
    it('should set items with received value from action', () => {
      const itemsResponse = [
        {
          id: '1234',
        },
      ] as ListItem[];
      const state = Object.freeze({ ...initialState });

      const newState = reducer(
        state,
        ContentListManagementActions.loadItemsSuccess({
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

  describe('contentListAddedSuccess', () => {
    it('should add contentList to contentLists', () => {
      const contentList = {
        id: '1234',
        description: 'test1',
      } as ContentList;
      const state = Object.freeze({ ...initialState });

      const newState = reducer(
        state,
        ContentListManagementActions.contentListAddedSuccess({
          contentList: contentList,
        })
      );
      expect(newState).toEqual({
        ...state,
        contentLists: [contentList],
      });
    });

    it('should set hasChildren to true for parent contentList', () => {
      const contentList = {
        id: '1234',
        description: 'test1',
        parentId: '2345',
      } as ContentList;
      const parentContentList = {
        id: '2345',
        description: 'test2',
        hasChildren: false,
      } as ContentList;
      const state = Object.freeze({ ...initialState, contentLists: [parentContentList] });

      const newState = reducer(
        state,
        ContentListManagementActions.contentListAddedSuccess({
          contentList: contentList,
        })
      );
      expect(newState).toEqual({
        ...state,
        contentLists: [{ ...parentContentList, hasChildren: true }, contentList],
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
