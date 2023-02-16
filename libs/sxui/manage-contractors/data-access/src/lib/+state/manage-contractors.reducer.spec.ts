import { AssignPopupRequest, EditPopupRequest, UploadPopupRequest, Contractor } from '@hcworkspace/sxui/manage-contractors/model';
import * as ManageContractorsActions from './manage-contractors.actions'; 
import { ManageContractorsState, manageContractorsReducer } from './manage-contractors.reducer';

describe('ManageContractors Reducer', () => {
  const contractorsMockData = {
    branch: 'TSC',
    address: 'San Diego CA9',
    contractorName: 'TSC IAN JOSLIN',
    user: 'Kelly Test',
    companyAddress: 'San Diego CA',
    status: 'Approved',
    statusDate: '2012-04-30T02:15:12.356Z',
    priceColumn: 'Price',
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
        userName: 'User Name',
        notificationFlag: true,
        attachmentFlag: true,
        id: 1,
        imageSrc: '/assets/images/profile.svg',
      },
    ],
  } as Contractor;

  const mockRequest1 = {
    flag: true,
    data: contractorsMockData,
  };

  const mockRequest2 = {
    flag: true,
    data: null,
  };

  const mockRequest3 = {
    flag: false,
    data: null,
  };

  describe('assign popup', () => {
    it('should open assign popup', () => {
      const action = ManageContractorsActions.openAssignPopUp({ assignPopupRequest: mockRequest2 });

      const result = manageContractorsReducer({ assignPopupVisible: true } as ManageContractorsState, action);

      expect(result.assignPopupVisible).toBeTruthy();
    });

    it('should close assign popup', () => {
      const action = ManageContractorsActions.closeAssignPopUp({ assignPopupRequest: mockRequest3 });

      const result = manageContractorsReducer({ assignPopupVisible: false } as ManageContractorsState, action);

      expect(result.assignPopupVisible).toBeFalsy();
    });
  });

  describe('upload popup', () => {
    it('should open upload popup', () => {
      const action = ManageContractorsActions.openUploadPopUp({ uploadPopupRequest: mockRequest2 });

      const result = manageContractorsReducer({ uploadPopupVisible: true } as ManageContractorsState, action);

      expect(result.uploadPopupVisible).toBeTruthy();
    });

    it('should close upload popup', () => {
      const action = ManageContractorsActions.closeUploadPopUp({ uploadPopupRequest: mockRequest3 });

      const result = manageContractorsReducer({ uploadPopupVisible: false } as ManageContractorsState, action);

      expect(result.uploadPopupVisible).toBeFalsy();
    });
  });

  describe('edit popup', () => {
    it('should open edit popup', () => {
      const action = ManageContractorsActions.openEditPopUp({ editPopupRequest: mockRequest2 });

      const result = manageContractorsReducer({ editPopupVisible: true } as ManageContractorsState, action);

      expect(result.editPopupVisible).toBeTruthy();
    });

    it('should close edit popup', () => {
      const action = ManageContractorsActions.closeEditPopUp({ editPopupRequest: mockRequest3 });

      const result = manageContractorsReducer({ editPopupVisible: false } as ManageContractorsState, action);

      expect(result.editPopupVisible).toBeFalsy();
    });
  });

  describe('assign contractor list data', () => {
    it('should get popup data', () => {
      const action = ManageContractorsActions.openAssignPopUp({ assignPopupRequest: mockRequest1 });

      const result = manageContractorsReducer(
        { assignPopupVisible: mockRequest1.flag, assignPopupData: mockRequest1.data } as ManageContractorsState,
        action
      );

      expect(result.assignPopupData).toEqual(contractorsMockData);
    });
  });

  describe('edit Relationship data', () => {
    it('should get edit Relationship data', () => {
      const action = ManageContractorsActions.openEditPopUp({ editPopupRequest: mockRequest1 });

      const result = manageContractorsReducer(
        { editPopupVisible: mockRequest1.flag, editRelationShipData: mockRequest1.data } as ManageContractorsState,
        action
      );

      expect(result.editRelationShipData).toEqual(contractorsMockData);
    });
  });

  describe('upload price modal data', () => {
    it('should get upload price data', () => {
      const action = ManageContractorsActions.openUploadPopUp({ uploadPopupRequest: mockRequest1 });

      const result = manageContractorsReducer(
        { uploadPopupVisible: mockRequest1.flag, uploadPriceData: mockRequest1.data } as ManageContractorsState,
        action
      );

      expect(result.uploadPriceData).toEqual(contractorsMockData);
    });
  });
});
