import * as ContentListManagementActions from './content-list-management.actions';
import { ContentListManagementState, clearFeatureState, reducer } from './content-list-management.reducer';
import cloneDeep from 'lodash/cloneDeep';
import { HttpErrorResponse } from '@angular/common/http';
import { ContentListTreeItem } from '../models/content-list-tree-item';

describe('ContentListManagement Reducer', () => {
  let initialState: ContentListManagementState;

  beforeEach(() => {
    initialState = {
      contentListTreeItems: [],
      categories: [],
    };
  });

  describe('categoriesUpdated', () => {
    it('should set categories with received value from action', () => {
      initialState.categories = [{ id: 'electricalId', name: 'Electrical' }];
      const state = Object.freeze({ ...initialState });

      const newState = reducer(
        state,
        ContentListManagementActions.categoriesUpdated({ categories: [{ id: 'electricalId', name: 'Mechanical' }] })
      );
      expect(newState).toEqual({
        ...state,
        categories: [{ id: 'electricalId', name: 'Mechanical' }],
      });
    });
  });

  describe('loadContentListTreeItemsSuccess', () => {
    it('should set contentListTreeItems with received value from action', () => {
      const contentListTreeItemsResponse = [
        {
          id: '1234',
          name: 'test1',
        },
        {
          id: '2345',
          name: 'test2',
        },
      ] as ContentListTreeItem[];
      const state = Object.freeze({ ...initialState });

      const newState = reducer(
        state,
        ContentListManagementActions.loadContentListTreeItemsSuccess({
          loadedContentListTreeItems: contentListTreeItemsResponse,
        })
      );
      expect(newState).toEqual({
        ...state,
        contentListTreeItems: contentListTreeItemsResponse,
      });
    });
  });

  describe('loadContentListTreeItemsFailure', () => {
    it('should not set contentListTreeItems', () => {
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });
      const state = Object.freeze({ ...initialState });

      const newState = reducer(
        state,
        ContentListManagementActions.loadContentListTreeItemsFailure({
          error: errorResponse,
        })
      );
      expect(newState).toEqual(initialState);
    });
  });

  describe('Metareducer clearState', () => {
    [ContentListManagementActions.clearState].forEach((clearAction) => {
      it(`should clear the state when clear state action ${clearAction.type} type is received`, () => {
        const populatedState = cloneDeep(initialState);
        populatedState.categories = [{ id: 'electricalId', name: 'Electrical' }];
        const favoritesReducer = clearFeatureState(reducer);
        const reducedState = favoritesReducer(populatedState, clearAction);

        expect(reducedState).toEqual(initialState);
      });
    });

    it('should NOT clear the state when a regular action is received', () => {
      const populatedState = cloneDeep(initialState);
      populatedState.categories = [{ id: 'electricalId', name: 'Electrical' }];
      const favoritesReducer = clearFeatureState(reducer);
      const reducedState = favoritesReducer(populatedState, { type: 'action' });

      expect(reducedState).toEqual(populatedState);
    });
  });
});
