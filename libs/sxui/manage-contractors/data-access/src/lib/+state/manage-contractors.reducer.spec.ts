import { AssignPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';
import { Action } from '@ngrx/store';

import * as ManageContractorsActions from './manage-contractors.actions';
import { ManageContractorsEntity } from './manage-contractors.models';
import {
  ManageContractorsState,
  initialManageContractorsState,
  manageContractorsReducer,
} from './manage-contractors.reducer';

describe('ManageContractors Reducer', () => {
  const createManageContractorsEntity = (id: string, name = ''): ManageContractorsEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('valid ManageContractors actions', () => {

    it('initManageContractors', () => {
      const action = ManageContractorsActions.initManageContractors();

      const result: ManageContractorsState = manageContractorsReducer(initialManageContractorsState, action);
      expect(result.loaded).toBeFalsy();
    });

    it('loadManageContractorsSuccess should return the list of known ManageContractors', () => {
      const manageContractors = [
        createManageContractorsEntity('PRODUCT-AAA'),
        createManageContractorsEntity('PRODUCT-zzz'),
      ];
      const action = ManageContractorsActions.loadManageContractorsSuccess({ manageContractors });

      const result: ManageContractorsState = manageContractorsReducer(initialManageContractorsState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });

    it('loadManageContractorsFailure should return error', () => {
      const error = 'error message'
      const action = ManageContractorsActions.loadManageContractorsFailure({ error });

      const result: ManageContractorsState = manageContractorsReducer(initialManageContractorsState, action);

      expect(result.error).toEqual('error message')
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = manageContractorsReducer(initialManageContractorsState, action);

      expect(result).toBe(initialManageContractorsState);
    });
  });

  describe('open assign popup', () => {
    it('should open assign popup', () => {
      const action = ManageContractorsActions.openAssignPopUp({ assignPopupRequest: <AssignPopupRequest>{} });

      const result = manageContractorsReducer({ assignPopupVisible: true } as ManageContractorsState, action);

      expect(result).toBeTruthy();
    });
  });

});
