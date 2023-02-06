import { AssignPopupRequest, EditPopupRequest, UploadPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';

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

  describe('open upload popup', () => {
    it('should open upload popup', () => {
      const action = ManageContractorsActions.openUploadPopUp({ uploadPopupRequest: <UploadPopupRequest>{} });

      const result = manageContractorsReducer({ uploadPopupVisible: true } as ManageContractorsState, action);

      expect(result).toBeTruthy();
    });
  });

  describe('open edit popup', () => {
    it('should open edit popup', () => {
      const action = ManageContractorsActions.openEditPopUp({ editPopupRequest: <EditPopupRequest>{} });

      const result = manageContractorsReducer({ editPopupVisible: true } as ManageContractorsState, action);

      expect(result).toBeTruthy();
    });
  });
});
