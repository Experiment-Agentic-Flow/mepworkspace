import {
  ManageContractorsPartialState,
  initialManageContractorsState,
} from './manage-contractors.reducer';
import * as ManageContractorsSelectors from './manage-contractors.selectors';


describe('ManageContractors Selectors', () => {
  let state: ManageContractorsPartialState;

  describe('isAssignPopupVisible', () => {
    it('should return popup visibleflag', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          assignPopupVisible: true
        }
      }
      const result = ManageContractorsSelectors.isAssignPopupVisible(state);
      expect(result).toEqual(true);
    });
  });

  describe('isUploadPopupVisible', () => {
    it('should return popup visibleflag', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          uploadPopupVisible: true
        }
      }
      const result = ManageContractorsSelectors.isUploadPopupVisible(state);
      expect(result).toEqual(true);
    });
  });

  describe('isEditPopupVisible', () => {
    it('should return popup visibleflag', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          editPopupVisible: true
        }
      }
      const result = ManageContractorsSelectors.isEditPopupVisible(state);
      expect(result).toEqual(true);
    });
  });
});
