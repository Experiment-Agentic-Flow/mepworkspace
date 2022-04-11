import { Action } from '@ngrx/store';

import * as ViewsActions from './views.actions';
import { ViewsEntity } from './views.models';
import { State, initialState, reducer } from './views.reducer';

describe('Views Reducer', () => {
  const createViewsEntity = (id: string, name = ''): ViewsEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('valid Views actions', () => {
    it('loadViewsSuccess should return the list of known Views', () => {
      const views = [createViewsEntity('PRODUCT-AAA'), createViewsEntity('PRODUCT-zzz')];
      const action = ViewsActions.loadViewsSuccess({ views });

      const result: State = reducer(initialState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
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
