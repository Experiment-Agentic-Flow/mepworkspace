import { AssignPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';

import * as ManageContractorsActions from './manage-contractors.actions';
import {
  ManageContractorsState,
  manageContractorsReducer,
} from './manage-contractors.reducer';

describe('ManageContractors Reducer', () => {
  describe('open assign popup', () => {
    it('should open assign popup', () => {
      const action = ManageContractorsActions.openAssignPopUp({ assignPopupRequest: <AssignPopupRequest>{} });

      const result = manageContractorsReducer({ assignPopupVisible: true } as ManageContractorsState, action);

      expect(result).toBeTruthy();
    });

    it('loadManageContractorsFailure should return error', () => {
      const error = 'error message'
      const action = ManageContractorsActions.loadManageContractorsFailure({ error });

      const result: ManageContractorsState = manageContractorsReducer(initialManageContractorsState, action);

      expect(result.error).toEqual('error message')
    });

    it('loadManageContractorsFailure should return error', () => {
      const error = 'error message'
      const action = ManageContractorsActions.loadManageContractorsFailure({ error });

      const result: ManageContractorsState = manageContractorsReducer(initialManageContractorsState, action);

      expect(result.error).toEqual('error message')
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
