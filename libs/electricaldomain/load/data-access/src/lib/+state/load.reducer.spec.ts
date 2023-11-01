import { Action } from '@ngrx/store';

import * as LoadActions from './load.actions';
import { LoadEntity } from './load.models';
import { LoadState, initialLoadState, loadReducer } from './load.reducer';

describe('Load Reducer', () => {
  // const createLoadEntity = (id: string, name = ''): LoadEntity => ({
  //   id,
  //   name: name || `name-${id}`,
  // });

  // describe('valid Load actions', () => {
  //   it('loadLoadSuccess should return the list of known Load', () => {
  //     const load = [createLoadEntity('PRODUCT-AAA'), createLoadEntity('PRODUCT-zzz')];
  //     const action = LoadActions.loadLoadSuccess({ load });

  //     const result: LoadState = loadReducer(initialLoadState, action);

  //     expect(result.loaded).toBe(true);
  //     expect(result.ids.length).toBe(2);
  //   });
  // });  

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = loadReducer(initialLoadState, action);

      expect(result).toBe(initialLoadState);
    });
  });
});
