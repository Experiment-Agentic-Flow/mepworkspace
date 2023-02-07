import { AssignPopupRequest, EditPopupRequest, UploadPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';

import * as ManageContractorsActions from './manage-contractors.actions';
import {
  ManageContractorsState,
  manageContractorsReducer,
} from './manage-contractors.reducer';

describe('ManageContractors Reducer', () => {
  const mockRequest1 = {
    flag: true
  };

  const mockRequest2 = {
    flag: false
  };

  describe('assign popup', () => {
    it('should open assign popup', () => {
      const action = ManageContractorsActions.openAssignPopUp({ assignPopupRequest: mockRequest1 });

      const result = manageContractorsReducer({ assignPopupVisible: true } as ManageContractorsState, action);

      expect(result.assignPopupVisible).toBeTruthy();
    });

    it('should close assign popup', () => {
      const action = ManageContractorsActions.closeAssignPopUp({ assignPopupRequest: mockRequest2 });

      const result = manageContractorsReducer({ assignPopupVisible: false } as ManageContractorsState, action);

      expect(result.assignPopupVisible).toBeFalsy();
    });
  });

  describe('upload popup', () => {
    it('should open upload popup', () => {
      const action = ManageContractorsActions.openUploadPopUp({ uploadPopupRequest: mockRequest1 });

      const result = manageContractorsReducer({ uploadPopupVisible: true } as ManageContractorsState, action);

      expect(result.uploadPopupVisible).toBeTruthy();
    });

    it('should close upload popup', () => {
      const action = ManageContractorsActions.closeUploadPopUp({ uploadPopupRequest: mockRequest2 });

      const result = manageContractorsReducer({ uploadPopupVisible: false } as ManageContractorsState, action);

      expect(result.uploadPopupVisible).toBeFalsy();
    });
  });

  describe('edit popup', () => {
    it('should open edit popup', () => {
      const action = ManageContractorsActions.openEditPopUp({ editPopupRequest: mockRequest1 });

      const result = manageContractorsReducer({ editPopupVisible: true } as ManageContractorsState, action);

      expect(result.editPopupVisible).toBeTruthy();
    });

    it('should close edit popup', () => {

      const action = ManageContractorsActions.closeEditPopUp({ editPopupRequest: mockRequest2 });

      const result = manageContractorsReducer({ editPopupVisible: false } as ManageContractorsState, action);

      expect(result.editPopupVisible).toBeFalsy();
    });
  });
});
