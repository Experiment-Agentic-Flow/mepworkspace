import { Action } from '@ngrx/store';

import * as LoadActions from './load.actions';
import { LoadEntity } from './load.models';
import { LoadState, initialLoadState, loadReducer } from './load.reducer';
import { ApplyResponse } from '../../../../../common/data-access/src/lib/common.models';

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
  const loadState = createLoadState('PRJ01', 'Load-1');
  const loadEntity = loadState.loadEntity ?? createLoadEntity('PRJ01', 'SUPP-1');

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = loadReducer(initialLoadState, action);

      expect(result).toBe(initialLoadState);
    });
  });

  describe('Initialize Load Actions', () => {

    it('initializeLoad should return a Load', () => {
      const loadStateLocal = loadState;
      loadStateLocal.loaded = true;
      const result = loadReducer(loadState, LoadActions.getLoadOptionsSuccess({ projectId: 'PRJ01', loadId: 'Load-1', load: loadEntity }));
      expect(result).toEqual(loadStateLocal);
    });

    it('initializeLoad should have an error if failed', () => {
      const errorText = 'An error occurred!!!'
      const error: any = { errorText };
      const result = loadReducer(initialLoadState, LoadActions.getLoadOptionsFailure({ error: errorText }));
      expect(result.error?.toString()).toBe(error.errorText);
      expect(result.loaded).toBeTruthy();
    });
  }
  )

  describe('Update Load', () => {
    it('updateLoad should execute successfully ', () => {

      //Arrange
      const loadStateLocal = loadState;
      const applyResponse: ApplyResponse = { success: true, errors: [] }
      loadStateLocal.applyErrors = applyResponse.errors;
      loadStateLocal.applySuccess = applyResponse.success;
      loadStateLocal.loaded = true;

      //Act
      const result = loadReducer(loadState, LoadActions.updateLoadSuccess({ applyResponse: applyResponse }));

      //Assert
      expect(result).toEqual(loadStateLocal);

    });

    it('updateLoad should have an error when failed ', () => {

      //Arrange
      const loadStateLocal = loadState;
      loadStateLocal.loaded = true;
      const errorText = 'An error occurred!!!'
      const error: any = { errorText };
      loadStateLocal.error = error;

      //Act
      const result = loadReducer(loadState, LoadActions.updateLoadFailure({ error: error }));

      //Assert
      expect(result).toEqual(loadStateLocal);

    });
  }
  )
});

//Factory method to create a LoadEntity
function createLoadEntity(projectId: string, loadId: string): LoadEntity {
  return { loadId: loadId, projectId: projectId }
}

function createLoadState(projectId: string, loadId: string): LoadState {
  return {
    loadId: loadId,
    projectId: projectId,
    loadEntity: createLoadEntity(projectId, loadId),
    loaded: false,
  }
}
