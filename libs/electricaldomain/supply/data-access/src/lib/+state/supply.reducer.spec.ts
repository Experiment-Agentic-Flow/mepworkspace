import { Action } from '@ngrx/store';
import exp from 'constants';

import * as SupplyActions from './supply.actions';
import { SupplyEntity } from './supply.models';
import { ApplyResponse } from '../../../../../common/data-access/src/lib/common.models';
import { SupplyState, initialSupplyState, supplyReducer } from './supply.reducer';

describe('Supply Reducer', () => {
  const supplyState = createSupplyState('PRJ01', 'SUPP-1');
  const supplyEntity = supplyState.supplyEntity ?? createSupplyEntity('PRJ01', 'SUPP-1');

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;
      const result = supplyReducer(initialSupplyState, action);
      expect(result).toBe(initialSupplyState);
    });
  });

  describe('Initialize Action', () => {
    it('initPage action', () => {
      const initPageState: SupplyState = { loaded: false, isApplying: false, error: null, validationErrors: {} };
      const result = supplyReducer(initialSupplyState, SupplyActions.initPage());
      expect(result).toEqual(initPageState);
    });
  });

  describe('Initialize Supply Actions', () => {
    it('initializeSupply should return a Supply', () => {
      const supplyStateLocal = supplyState;
      supplyStateLocal.loaded = true;
      const result = supplyReducer(
        supplyState,
        SupplyActions.initializeSupplySuccess({ projectId: 'PRJ01', supplyId: 'SUPP-1', supply: supplyEntity })
      );
      expect(result).toEqual(supplyStateLocal);
    });

    it('initializeSupply should have an error if failed', () => {
      const errorText = 'An error occurred!!!';
      const error: any = { errorText };
      const result = supplyReducer(initialSupplyState, SupplyActions.initializeSupplyFailure({ error: errorText }));
      expect(result.error?.toString()).toBe(error.errorText);
      expect(result.loaded).toBeTruthy();
    });
  });

  describe('Update Supply', () => {
    it('updateSupply should set isApplying to true', () => {
      const result = supplyReducer(
        supplyState,
        SupplyActions.updateSupply({ projectId: 'PRJ01', supplyId: 'SUPP-1', viewSupply: {} as any })
      );

      expect(result.isApplying).toBeTruthy();
      expect(result.loaded).toBeFalsy();
    });
  });

  describe('Update Supply', () => {
    it('updateSupply should execute successfully ', () => {
      //Arrange
      const supplyStateLocal = supplyState;
      const applyResponse: ApplyResponse = { success: true, eventIds: [], errors: [] };
      supplyStateLocal.applyErrors = applyResponse.errors;
      supplyStateLocal.applySuccess = applyResponse.success;
      supplyStateLocal.loaded = true;
      supplyStateLocal.isApplying = false;

      //Act
      const result = supplyReducer(supplyState, SupplyActions.updateSupplySuccess({ applyResponse: applyResponse }));

      //Assert
      expect(result).toEqual(supplyStateLocal);
    });

    it('updateSupply should have an error when failed ', () => {
      //Arrange
      const supplyStateLocal = supplyState;
      supplyStateLocal.loaded = true;
      supplyStateLocal.isApplying = false;
      const errorText = 'An error occurred!!!';
      const error: any = { errorText };
      supplyStateLocal.error = error;

      //Act
      const result = supplyReducer(supplyState, SupplyActions.updateSupplyFailure({ error: error }));

      //Assert
      expect(result).toEqual(supplyStateLocal);
    });
  });
});

//Factory method to create a SupplyEntity
function createSupplyEntity(projectId: string, supplyId: string): SupplyEntity {
  return { supplyId: supplyId, projectId: projectId };
}

function createSupplyState(projectId: string, supplyId: string): SupplyState {
  return {
    supplyId: supplyId,
    projectId: projectId,
    supplyEntity: createSupplyEntity(projectId, supplyId),
    loaded: false,
    isApplying: false,
    validationErrors: {},
  };
}
