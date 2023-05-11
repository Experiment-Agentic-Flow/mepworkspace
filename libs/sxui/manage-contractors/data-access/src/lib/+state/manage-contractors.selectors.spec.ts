import { ManageContractorsPartialState, initialManageContractorsState } from './manage-contractors.reducer';
import * as ManageContractorsSelectors from './manage-contractors.selectors';

describe('ManageContractors Selectors', () => {
  let state: ManageContractorsPartialState;
  const mockData = {
    branch: 'Branch Name',
    address: 'Address',
    contractorName: 'Trade Service Contract',
    user: 'Peter Smith',
    companyAddress: 'Rancho Bernard',
    status: 'Rejected',
    statusDate: '2012-04-30T02:15:12.356Z',
    priceColumn: 'Test YE',
    requestedDate: '2012-04-30T02:15:12.356Z',
    companyCode: 5535,
    accountNumber: 83473873334,
    contractorEmail: 'hwagnertsc@mail.com',
    contractorPhone: '9843843344',
    phone: '(608) 698-9077',
    companyName: 'Trade Service',
    contactPerson: 'Hunter Wagner',
    supplierCompanyName: 'Innominds Distributor 1',
    users: [
      {
        userName: 'User Name 1',
        notificationFlag: true,
        attachmentFlag: true,
        id: 1,
        imageSrc: '/assets/images/profile.svg',
      },
    ],
  };

  describe('isAssignPopupVisible', () => {
    it('should return popup visibleflag', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          assignPopupVisible: true,
        },
      };
      const result = ManageContractorsSelectors.isAssignPopupVisible(state);
      expect(result).toEqual(true);
    });
  });

  describe('getAssignPopupData', () => {
    it('should return assign popup data', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          assignPopupData: mockData,
        },
      };
      const result = ManageContractorsSelectors.getAssignPopupData(state);
      expect(result).toEqual(mockData);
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

  describe('getRelationShipData', () => {
    it('should return edit relationship popup data', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          editRelationShipData: mockData,
        },
      };
      const result = ManageContractorsSelectors.getRelationShipData(state);
      expect(result).toEqual(mockData);
    });
  });

  describe('getUploadPriceData', () => {
    it('should return upload price popup data', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          uploadPriceData: mockData,
        },
      };
      const result = ManageContractorsSelectors.getUploadPriceData(state);
      expect(result).toEqual(mockData);
    });
  });
});
