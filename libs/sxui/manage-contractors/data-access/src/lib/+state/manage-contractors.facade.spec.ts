import { TestBed } from '@angular/core/testing';

import * as ManageContractorsActions from './manage-contractors.actions';
import { ManageContractorsFacade } from './manage-contractors.facade';
import { ManageContractorsState } from './manage-contractors.reducer';
import {
  AssignPopupRequest,
  Contractor,
  DistributorContactOperationsModel,
  DistributorSettings,
  DistributorUserModel,
  EditPopupRequest,
  RelationshipStatusEnum,
  UpdateRelationshipDetailsRequest,
  UploadPopupRequest
} from '@hcworkspace/sxui/manage-contractors/model';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import * as ManageContractorsSelectors from './manage-contractors.selectors';
import { EMPTY, of, ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';

describe('ManageContractorsFacade', () => {
  let actions$: ReplaySubject<any>;
  let mockDistributorContact: DistributorUserModel;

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
        imageSrc: '/assets/images/profile.svg'
      }
    ]
  } as Contractor;
  const testRelationshipId = 'test1';
  const mockUpdateRelationshipOperation: UpdateRelationshipDetailsRequest = {
    op: '/add',
    path: '/status',
    value: RelationshipStatusEnum.Approved
  };


  mockDistributorContact = {
    attachmentFlag: true,
    id: 1,
    imageSrc: '/assets/images/profile.svg',
    notificationFlag: true,
    userName: 'User Name 1'
  };
  let store: MockStore<ManageContractorsState>;
  actions$ = new ReplaySubject(1);

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ManageContractorsFacade, provideMockStore({}), provideMockActions(() => actions$)]
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('assign point of contact popup: ', () => {
    it('should dispatch an action to open assign popup', () => {
      const assignPopupRequest = <AssignPopupRequest>{
        flag: true
      };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(ManageContractorsFacade);
      subject.openAssignPopUp(assignPopupRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ManageContractorsActions.openAssignPopUp({
          assignPopupRequest
        })
      );
    });

    it('should dispatch an action to close assign popup', () => {
      const assignPopupRequest = <AssignPopupRequest>{
        flag: false
      };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(ManageContractorsFacade);
      subject.closeAssignPopUp(assignPopupRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ManageContractorsActions.closeAssignPopUp({
          assignPopupRequest
        })
      );
    });
  });

  describe('upload price file popup: ', () => {
    it('should dispatch an action to open upload popup', () => {
      const uploadPopupRequest = <UploadPopupRequest>{
        flag: true
      };

      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.openUploadPopUp(uploadPopupRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ManageContractorsActions.openUploadPopUp({
          uploadPopupRequest
        })
      );
    });

    it('should dispatch an action to close upload popup', () => {
      const uploadPopupRequest = <UploadPopupRequest>{
        flag: false
      };

      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.closeUploadPopUp(uploadPopupRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ManageContractorsActions.closeUploadPopUp({
          uploadPopupRequest
        })
      );
    });
  });

  describe('edit popup: ', () => {
    it('should dispatch an action to open edit popup', () => {
      const editPopupRequest = <EditPopupRequest>{
        flag: true
      };

      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.openEditPopUp(editPopupRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ManageContractorsActions.openEditPopUp({
          editPopupRequest
        })
      );
    });

    it('should dispatch an action to close edit popup', () => {
      const editPopupRequest = <EditPopupRequest>{
        flag: false
      };

      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.closeEditPopUp(editPopupRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ManageContractorsActions.closeEditPopUp({
          editPopupRequest
        })
      );
    });
  });

  describe('editRelationshipData$', () => {
    it('should return relationship data', () => {
      const store = TestBed.inject(Store);
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === ManageContractorsSelectors.getRelationshipData) {
          return of(contractorsMockData);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(ManageContractorsFacade);
      const emits = [];
      subject.editRelationshipData$.subscribe((data) => emits.push(data));

      expect(emits[0]).toEqual(contractorsMockData);
    });
  });

  describe('uploadPriceData$', () => {
    it('should return upload Price Data', () => {
      const store = TestBed.inject(Store);
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === ManageContractorsSelectors.getUploadPriceData) {
          return of(contractorsMockData);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(ManageContractorsFacade);
      const emits = [];
      subject.uploadPriceData$.subscribe((data) => emits.push(data));

      expect(emits[0]).toEqual(contractorsMockData);
    });
  });

  describe('getAllRelationships$', () => {
    it('should dispatch an action get all relationships', () => {
      const props = { pageNumber: 1, pageSize: 100, distributorIds: [] };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.loadAllRelationships(1, [], 100);

      expect(storeMock.dispatch).toHaveBeenCalledWith(ManageContractorsActions.loadAllRelationships(props));
    });
  });

  describe('getContractorDetails$', () => {
    it('should dispatch an action to add contractor details', () => {
      const props = { contractorIds: [] };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.loadContractorDetails(props.contractorIds);

      expect(storeMock.dispatch).toHaveBeenCalledWith(ManageContractorsActions.loadContractorDetails(props));
    });
  });

  describe('getDistributorBranches$', () => {
    it('should dispatch an action to get distributor branches', () => {
      const props = { pageNumber: 1, pageSize: 100 };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.loadDistributorBranches(props.pageNumber, props.pageSize);

      expect(storeMock.dispatch).toHaveBeenCalledWith(ManageContractorsActions.loadDistributorBranches(props));
    });
  });

  describe('isUpdatedRelationshipDetailsSuccess$', () => {
    it('should capture update relation ship details success action', () => {
      const subject = TestBed.inject(ManageContractorsFacade);
      const emits = [];
      subject.isUpdatedRelationshipDetailsSuccess$.subscribe((success) => emits.push(success));

      actions$.next(ManageContractorsActions.updatedRelationshipDetailsSuccess());

      expect(emits[0]).toEqual(ManageContractorsActions.updatedRelationshipDetailsSuccess());
    });
  });

  describe('isUpdatedRelationshipDetailsFailure$', () => {
    it('should capture update relation ship details failure action', () => {
      const subject = TestBed.inject(ManageContractorsFacade);
      const emits = [];
      subject.isUpdatedRelationshipDetailsFailure$.subscribe((failure) => emits.push(failure));

      actions$.next(ManageContractorsActions.updatedRelationshipDetailsFailure());

      expect(emits[0]).toEqual(ManageContractorsActions.updatedRelationshipDetailsFailure());
    });
  });

  describe('updateRelationshipDetails', () => {
    it('should dispatch an action to edit relationship details', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.updateRelationshipDetails(testRelationshipId, [mockUpdateRelationshipOperation]);

      expect(storeMock.dispatch).toHaveBeenCalledWith(ManageContractorsActions.updatedRelationshipDetails({
        relationshipId: testRelationshipId,
        operations: [mockUpdateRelationshipOperation]
      }));
    });
  });

  describe('loadPriceColumns', () => {
    it('should dispatch an action to get price columns', () => {
      const props = { pageNumber: 1, pageSize: 100 };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.loadPriceColumns(props.pageNumber, props.pageSize);

      expect(storeMock.dispatch).toHaveBeenCalledWith(ManageContractorsActions.loadPriceColumns(props));
    });
  });

  describe('loadDistributorUsers', () => {
    it('should dispatch an action to load distributor users', () => {
      const props = { pageNumber: 1, pageSize: 100 };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.loadDistributorUsers(props.pageNumber, props.pageSize);

      expect(storeMock.dispatch).toHaveBeenCalledWith(ManageContractorsActions.loadDistributorUsers(props));
    });
  });

  describe('loadDistributorContacts', () => {
    it('should dispatch an action to load distributor contacts', () => {
      const props = { pageNumber: 1, pageSize: 100, relationshipId: 'testId' };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.loadDistributorContacts(props.pageNumber, props.pageSize, props.relationshipId);

      expect(storeMock.dispatch).toHaveBeenCalledWith(ManageContractorsActions.loadDistributorContacts(props));
    });
  });

  describe('updateDistributorContacts', () => {
    it('should dispatch an action to update distributor contacts', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.updateDistributorContacts(mockDistributorContact, testRelationshipId);

      expect(storeMock.dispatch).toHaveBeenCalledWith(ManageContractorsActions.updateDistributorContacts({
        contact: mockDistributorContact,
        relationshipId: testRelationshipId
      }));
    });
  });

  describe('updateDistributorContacts', () => {
    it('should dispatch an action to reset distributor contacts data in the store', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.resetDistributorContactsData();

      expect(storeMock.dispatch).toHaveBeenCalledWith(ManageContractorsActions.resetDistributorContactsData());
    });
  });

  describe('clearEditRelationshipPriceColumnData', () => {
    it('should dispatch an action to clear price column data', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.clearEditRelationshipPriceColumnData();

      expect(storeMock.dispatch).toHaveBeenCalledWith(ManageContractorsActions.clearEditRelationshipPriceColumnData());
    });
  });

  describe('updateDistributorContact', () => {
    const mockContactId = 'testId';
    const mockDistributorContactOperation: DistributorContactOperationsModel = {
      op: 'replace',
      value: 'True',
      path: `/details/${DistributorSettings.AttachAnalysisToNotification}`
    };

    it('should dispatch an action to update distributor contact', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.updateDistributorContact([{contactId: mockContactId, operation: mockDistributorContactOperation}]);

      expect(storeMock.dispatch).toHaveBeenCalledWith(ManageContractorsActions.updateDistributorContact({
        updatedSettings: [{
          contactId: mockContactId,
          operation: mockDistributorContactOperation
        }]
      }));
    });
  });

  describe('deleteDistributorContact', () => {
    it('should dispatch an action to delete users', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ManageContractorsFacade);
      subject.deleteDistributorContact([mockDistributorContact.distributorContactId]);

      expect(storeMock.dispatch).toHaveBeenCalledWith(ManageContractorsActions.deleteDistributorContact({contactIds: [mockDistributorContact.distributorContactId]}));
    });
  });
});
