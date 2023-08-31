import { Action } from '@ngrx/store';

import * as MepGridViewsActions from './mep-grid-views.actions';
import { MepGridViewsEntity } from './mep-grid-views.models';
import { MepGridViewsState, initialMepGridViewsState, mepGridViewsReducer } from './mep-grid-views.reducer';

describe('MepGridViews Reducer', () => {
  const createMepGridViewsEntity = (id: string, name = ''): MepGridViewsEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('valid MepGridViews actions', () => {
    it('loadMepGridViewsSuccess should return the list of known MepGridViews', () => {
      const mepGridViews = [createMepGridViewsEntity('PRODUCT-AAA'), createMepGridViewsEntity('PRODUCT-zzz')];
      const action = MepGridViewsActions.loadMepGridViewsSuccess({ mepGridViews });

      const result: MepGridViewsState = mepGridViewsReducer(initialMepGridViewsState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = mepGridViewsReducer(initialMepGridViewsState, action);

      expect(result).toBe(initialMepGridViewsState);
    });
  });
});
