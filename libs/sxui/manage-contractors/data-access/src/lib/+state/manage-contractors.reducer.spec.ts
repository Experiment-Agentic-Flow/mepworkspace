import { AssignPopupRequest, EditPopupRequest, UploadPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';

import * as ManageContractorsActions from './manage-contractors.actions';
import { ContractorList } from '../../../../model/src/lib/models/contractors-list.model';
import {
  ManageContractorsState,
  manageContractorsReducer,
} from './manage-contractors.reducer';

describe('ManageContractors Reducer', () => { 
  
  const contractorsMockData = {
        "branch": "TSC",
        "address": "San Diego CA9",
        "contractorName": "TSC IAN JOSLIN",
        "user": "Kelly Test",
        "companyAddress": "San Diego CA",
        "status": "Approved",
        "statusDate": "2012-04-30T02:15:12.356Z",
        "priceColumn": "Price",
        "requestedDate": "2012-04-30T02:15:12.356Z",
        "companyCode": 5535,
        "accountNumber": 83473873334,
        "contractorEmail": "hwagnertsc@mail.com",
        "contractorPhone": "9843843344",
        "phone": "(608) 698-9077",
        "companyName": "Trade Service",
        "contactPerson": "Hunter Wagner",
        "supplierCompanyName": "Innominds Distributor 1",
        "users": [
            {
                "userName": "User Name",
                "notificationFlag": true,
                "attachmentFlag": true,
                "id": 1,
                "imageSrc": "/assets/images/profile.svg"
            }
        ]
    };  
  const mockRequest1 = {
    flag: true,
    data: contractorsMockData
  };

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

  describe('assign contractor list data', () => {
    it('should get popup data', () => {
      const action = ManageContractorsActions.openAssignPopUp({ assignPopupRequest: mockRequest1 });

      const result = manageContractorsReducer({ assignPopupVisible: mockRequest1.flag,assignPopupData:mockRequest1.data } as ManageContractorsState, action);

      expect(result.assignPopupData).toEqual(contractorsMockData);
    })
  })
});
