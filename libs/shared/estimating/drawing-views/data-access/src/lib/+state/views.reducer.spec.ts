import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { Action } from '@ngrx/store';
import { reduce } from 'rxjs/operators';

import * as ViewsActions from './views.actions';
import { ViewsState, initialState, reducer } from './views.reducer';

describe('Views Reducer', () => {
  const testViews: View[] = [
    {
      id: 'view-1',
      name: 'view-1',
      viewport: null,
      estimateJobId: 'estimate-1',
      companyId: 'company-1',
      creationDate: null,
      drawingId: 'drawing-1',
      userId: 'user-id',
      userName: 'user-name',
      linkedViewId: null,
      annotationGroupId: null,
    },
    {
      id: 'view-2',
      name: 'view-2',
      viewport: null,
      estimateJobId: 'estimate-1',
      companyId: 'company-1',
      creationDate: null,
      drawingId: 'drawing-1',
      userId: 'user-id',
      userName: 'user-name',
      linkedViewId: null,
      annotationGroupId: null,
    },
  ];

  describe('valid Views actions', () => {
    it('loadViews should set loaded to false', () => {
      const state = initialState;
      state.loaded = true;
      const action = ViewsActions.loadViews({ estimateJobId: 'estimate-1' });

      const result: ViewsState = reducer(state, action);

      expect(result.loaded).toBe(false);
    });

    it('loadViewsSuccess should return the list of known Views and set loaded to true', () => {
      const views = testViews;
      const action = ViewsActions.loadViewsSuccess({ views });

      const result: ViewsState = reducer(initialState, action);

      expect(result.loaded).toBe(true);
      expect(result.views).toEqual(testViews);
    });

    it('createPinnedViewSuccess should return the newly created View', () => {
      const view = {
        id: 'view-3',
        name: 'view-3',
        viewport: null,
        estimateJobId: 'estimate-1',
        companyId: 'company-1',
        creationDate: null,
        drawingId: 'drawing-1',
        userId: 'user-id',
        userName: 'user-name',
        linkedViewId: null,
        annotationGroupId: null,
      };
      const state = initialState;
      state.views = [];
      const action = ViewsActions.createPinnedViewSuccess({ view });

      const result: ViewsState = reducer(initialState, action);

      expect(result.views.length).toEqual(1);
      expect(result.views).toEqual([view]);
    });

    it('createLinkedViewSuccess should return the newly created Linked View', () => {
      const state = initialState;
      state.views = <any>[{ id: 'view-1' }];
      const linkedViews = <any>[{ id: 'view-3' }, { id: 'view-4' }];
      const action = ViewsActions.createLinkedViewSuccess({ linkedViews });

      const result: ViewsState = reducer(initialState, action);

      expect(result.views.length).toEqual(3);
      expect(result.views).toEqual(<any>[{ id: 'view-1' }, { id: 'view-3' }, { id: 'view-4' }]);
    });

    it('deletePinnedViewSuccess should return the views after deleting the selected view', () => {
      const views = [
        {
          id: 'view-1',
          name: 'view-2',
          viewport: null,
          estimateJobId: 'estimate-1',
          companyId: 'company-1',
          creationDate: null,
          drawingId: 'drawing-1',
          userId: 'user-id',
          userName: 'user-name',
          linkedViewId: null,
          annotationGroupId: null,
        },
        {
          id: 'view-3',
          name: 'view-3',
          viewport: null,
          estimateJobId: 'estimate-1',
          companyId: 'company-1',
          creationDate: null,
          drawingId: 'drawing-1',
          userId: 'user-id',
          userName: 'user-name',
          linkedViewId: null,
          annotationGroupId: null,
        },
      ];
      const state = initialState;
      state.views = views;
      const action = ViewsActions.deletePinnedViewSuccess({ viewId: 'test' });

      const result: ViewsState = reducer(state, action);

      expect(result.views.length).toEqual(2);
      expect(result.views).toEqual(views);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
