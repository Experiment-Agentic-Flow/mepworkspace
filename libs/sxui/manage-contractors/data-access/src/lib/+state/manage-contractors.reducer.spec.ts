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
  });

  describe('open assign popup', () => {
    it('should open assign popup', () => {
      const action = ManageContractorsActions.openAssignPopUp({ assignPopupRequest: <AssignPopupRequest>{} });

      const result = manageContractorsReducer({ assignPopupVisible: true } as ManageContractorsState, action);

      expect(result).toBeTruthy();
    });
  });

});
