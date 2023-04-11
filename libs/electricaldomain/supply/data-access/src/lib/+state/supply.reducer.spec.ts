import { Action } from '@ngrx/store';
import exp from 'constants';

import * as SupplyActions from './supply.actions';
import { SupplyEntity } from './supply.models';
import { SupplyState, initialSupplyState, supplyReducer } from './supply.reducer';

describe('Supply Reducer', () => {
  const supplyEntity = createSupplyEntity('PRJ01', 'SUPP-1');

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = supplyReducer(initialSupplyState, action);

      expect(result).toBe(initialSupplyState);
    });
  });

  it('initializeSupply should return a Supply', () => {

    const result = supplyReducer(initialSupplyState, SupplyActions.initializeSupplySuccess({ supply: supplyEntity}));

    expect(result.projectId == supplyEntity.projectId).toBeTrue();
    expect(result.loaded == true).toBeTrue();
    });
    
  }
  )
//});

//Factory method to create a SupplyEntity
function createSupplyEntity(projectId: string, supplyId: string) : SupplyEntity{
  return {supplyId: supplyId, projectId: projectId }
}
