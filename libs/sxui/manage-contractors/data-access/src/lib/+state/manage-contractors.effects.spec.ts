import { provideMockActions } from '@ngrx/effects/testing';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import {
  BatchResponse,
  ContactResponse,
  ContactResponseItem,
  ContractorResponse,
  DistributorContactModel,
  DistributorContactOperationsModel,
  DistributorResponse,
  DistributorSettings,
  DistributorUserModel,
  DistributorUserResponseModel,
  EditPopupRequest,
  Relationship,
  RelationshipResponse,
  RelationshipStatusEnum,
  UpdateRelationshipDetailsRequest,
} from '@hcworkspace/sxui/manage-contractors/model';
import { AddressResponse } from 'libs/sxui/manage-contractors/model/src/lib/models/address-response.model';
import { ContractorSummary } from 'libs/sxui/manage-contractors/model/src/lib/models/contractor-summary.model';
import { DistributorSummary } from 'libs/sxui/manage-contractors/model/src/lib/models/distributor.-summary.model';
import { RelationshipManagerService } from '../services/relationship-manager.service';
import { MockService } from 'ng-mocks';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { ContractorService } from '../services/contractor.service';
import { DistributorService } from '../services/distributor.service';
import { TestBed } from '@angular/core/testing';
import { ManageContractorsEffects } from './manage-contractors.effects';
import * as ManageContractorsActions from './manage-contractors.actions';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { DistributorFilesService } from '../services/distributor-files.service';

describe('ManageContractorsEffects', () => {
  let actions$: ReplaySubject<any>;
  let mockDistributorSummary: DistributorSummary;
  let mockContractorSummary: ContractorSummary;
  let mockRelationshipResponse: RelationshipResponse;
  let mockRelationship: Relationship;
  let mockRelationships: Paginated<Relationship>;
  let mockDistributors: Paginated<DistributorResponse>;
  let mockDistributorResponse: DistributorResponse;
  let mockDistributorUser: DistributorUserModel;
  let mockDistributorContactUser: DistributorUserResponseModel;
  let mockDistributorContact: DistributorContactModel;
  let mockDistributorUsersResponse: Paginated<DistributorUserResponseModel>;
  let mockDistributorContactsResponse: Paginated<DistributorContactModel>;
  let mockAddressResponse: AddressResponse;
  let mockContactResponse: ContactResponse;
  let mockContractorResponse: ContractorResponse;
  let mockContactResponseItem: ContactResponseItem;
  let mockContractorDetails: BatchResponse<ContactResponseItem>;
  let mockPriceColumns: Paginated<string>;

  const testRelationshipId = 'test1';
  const mockUpdateRelationshipOperation: UpdateRelationshipDetailsRequest = {
    op: '/add',
    path: '/status',
    value: RelationshipStatusEnum.Approved,
  };

  beforeEach(() => {
    mockDistributorSummary = {
      id: '1',
      name: 'distributorTestName',
      url: 'distributorTestUrl',
    } as DistributorSummary;

    mockContractorSummary = {
      id: '2',
      name: 'contractorTestName',
      url: 'contractorTestUrl',
    } as ContractorSummary;

    mockRelationshipResponse = {
      id: '3',
      distributor: mockDistributorSummary,
      contractor: mockContractorSummary,
      status: 'pending',
      statusUtc: '2020-10-10',
      details: [],
    } as RelationshipResponse;

    mockRelationship = {
      relationship: mockRelationshipResponse,
      pricingEnabled: true,
      orderingEnabled: false,
      accountNumber: 12314,
      priceColumn: '100',
      contractorPointOfContact: '12',
    } as Relationship;

    mockRelationships = {
      items: [mockRelationship],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 100,
    } as Paginated<Relationship>;

    mockPriceColumns = {
      items: ['100', '200'],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 100,
    } as Paginated<string>;

    mockAddressResponse = {
      address1: 'address-1-test',
      address2: 'address-2-test',
      city: 'city-test',
      country: 'country-test',
      stateProvince: 'state-test',
      postalCode: 'postal-code-test',
    } as AddressResponse;

    mockDistributorResponse = {
      id: '4',
      name: 'distributorTestName',
      branchName: 'distributorBranchName',
      phone: '834848309',
      address: mockAddressResponse,
    } as DistributorResponse;

    mockDistributors = {
      items: [mockDistributorResponse],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 100,
    } as Paginated<DistributorResponse>;

    mockDistributorContactUser = { id: 1, name: 'distributorUserTestName' };

    mockDistributorUser = {
      userName: 'User Name 1',
      notificationFlag: true,
      attachmentFlag: true,
      id: 1,
      imageSrc: '/assets/images/profile.svg',
    };

    mockDistributorContact = {
      attachAnalysisToNotification: true,
      id: 'test1',
      notifyOfRequests: true,
      distributorUser: mockDistributorContactUser,
    };

    mockDistributorUsersResponse = {
      items: [mockDistributorContactUser],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 100,
    };

    mockDistributorContactsResponse = {
      items: [mockDistributorContact],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 100,
    };

    mockContractorResponse = {
      id: '10',
      name: 'contractorTestName',
      phone: '2134232-322',
      address: mockAddressResponse,
    } as ContractorResponse;

    mockContactResponse = {
      userId: '10',
      name: 'testUser',
      contractor: mockContractorResponse,
      email: 'something@gmail.com',
    } as ContactResponse;

    mockContactResponseItem = {
      identifier: '10',
      item: mockContactResponse,
    } as ContactResponseItem;

    mockContractorDetails = {
      requestCount: 1,
      missingCount: 0,
      itemCount: 1,
      items: [mockContactResponseItem],
    } as BatchResponse<ContactResponseItem>;

    const relatinhipManagerServiceStub = MockService(RelationshipManagerService, {
      getRelationships: () => EMPTY,
    });

    const contractorServiceStub = MockService(ContractorService, {
      getContractorDetails: () => EMPTY,
    });

    const distributorServiceStub = MockService(DistributorService, {
      getBranches: () => EMPTY,
    });

    const distributorFilesServiceStub = MockService(DistributorFilesService, {
      getPriceColumns: () => EMPTY,
    });

    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [
        ManageContractorsEffects,
        { provide: RelationshipManagerService, useFactory: () => relatinhipManagerServiceStub },
        { provide: DistributorService, useFactory: () => distributorServiceStub },
        { provide: ContractorService, useFactory: () => contractorServiceStub },
        { provide: DistributorFilesService, useFactory: () => distributorFilesServiceStub },

        provideMockActions(() => actions$),
      ],
    });
  });

  describe('getAllRelationships$', () => {
    it('should return all relationships with success', () => {
      const request = { pageNumber: 1, pageSize: 100, distributorIds: [] };
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      spyOn(relationshipManagerService, 'getRelationships').and.returnValue(of(mockRelationships));
      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.getAllRelationships$.subscribe((result) => emits.push(result));

      actions$.next(ManageContractorsActions.loadAllRelationships(request));

      expect(emits[0]).toEqual(
        ManageContractorsActions.loadAllRelationshipsSuccess({ relationships: mockRelationships })
      );
      expect(relationshipManagerService.getRelationships).toHaveBeenCalledWith(
        request.pageNumber,
        request.pageSize,
        request.distributorIds
      );
    });

    it('should return a load relationships failure', () => {
      const request = { pageNumber: 1, pageSize: 100, distributorIds: [] };
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      spyOn(relationshipManagerService, 'getRelationships').and.returnValue(throwError('error'));
      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.getAllRelationships$.subscribe((result) => emits.push(result));

      actions$.next(ManageContractorsActions.loadAllRelationships(request));
      expect(emits[0]).toEqual(ManageContractorsActions.loadAllRelationshipsFailure());
    });
  });

  describe('getDistributorBranches$', () => {
    it('should return all distributor branches with success', () => {
      const request = { pageNumber: 1, pageSize: 100 };
      const distributorService = TestBed.inject(DistributorService);
      spyOn(distributorService, 'getBranches').and.returnValue(of(mockDistributors));
      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.getDistributorBranches$.subscribe((result) => emits.push(result));

      actions$.next(ManageContractorsActions.loadDistributorBranches(request));

      expect(emits[0]).toEqual(
        ManageContractorsActions.loadDistributorBranchesSuccess({ distributorBranches: mockDistributors })
      );
      expect(distributorService.getBranches).toHaveBeenCalledWith(request.pageNumber, request.pageSize);
    });

    it('should get distributor branches, but fails', () => {
      const request = { pageNumber: 1, pageSize: 100 };
      const distributorService = TestBed.inject(DistributorService);
      spyOn(distributorService, 'getBranches').and.returnValue(throwError('error'));
      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.getDistributorBranches$.subscribe((result) => emits.push(result));

      actions$.next(ManageContractorsActions.loadDistributorBranches(request));

      expect(emits[0]).toEqual(ManageContractorsActions.loadDistributorBranchesFailure());
    });
  });

  describe('getContractorDetails$', () => {
    it('should return contractors details with success', () => {
      const request = { contractorIds: [] };
      const contractorService = TestBed.inject(ContractorService);
      spyOn(contractorService, 'getContractorDetails').and.returnValue(of(mockContractorDetails));
      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.getContractorDetails$.subscribe((result) => emits.push(result));

      actions$.next(ManageContractorsActions.loadContractorDetails(request));

      expect(emits[0]).toEqual(
        ManageContractorsActions.loadContractorDetailsSuccess({ contractorDetails: mockContractorDetails })
      );
      expect(contractorService.getContractorDetails).toHaveBeenCalledWith(request.contractorIds);
    });

    it('should return contractors details, but fails', () => {
      const request = { contractorIds: [] };
      const contractorService = TestBed.inject(ContractorService);
      spyOn(contractorService, 'getContractorDetails').and.returnValue(throwError('error'));
      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.getContractorDetails$.subscribe((result) => emits.push(result));

      actions$.next(ManageContractorsActions.loadContractorDetails(request));

      expect(emits[0]).toEqual(ManageContractorsActions.loadContractorDetailsFailure());
    });
  });

  describe('updateRelationshipDetails$', () => {
    const request = { relationshipId: testRelationshipId, operations: [mockUpdateRelationshipOperation] };

    it('should edit relationship details with  success', () => {
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);

      const response = {
        status: 204,
        statusText: 'No Content',
        ok: true,
        type: HttpEventType.Response,
      } as HttpResponse<Object>;

      spyOn(relationshipManagerService, 'updateRelationship').and.returnValue(of(response));
      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.updateRelationshipDetails$.subscribe((result) => emits.push(result));

      actions$.next(ManageContractorsActions.updatedRelationshipDetails(request));

      expect(emits[0]).toEqual(ManageContractorsActions.updatedRelationshipDetailsSuccess());
      expect(relationshipManagerService.updateRelationship).toHaveBeenCalledWith(
        request.relationshipId,
        request.operations
      );
    });

    it('should return a load relationships failure', () => {
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);

      spyOn(relationshipManagerService, 'updateRelationship').and.returnValue(throwError('error'));
      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.updateRelationshipDetails$.subscribe((result) => emits.push(result));

      actions$.next(ManageContractorsActions.updatedRelationshipDetails(request));

      expect(emits[0]).toEqual(ManageContractorsActions.updatedRelationshipDetailsFailure());
      expect(relationshipManagerService.updateRelationship).toHaveBeenCalledWith(
        request.relationshipId,
        request.operations
      );
    });

    it('should edit relationship details with  success', () => {
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);

      const response = {
        status: 401,
        statusText: 'Unauthorized',
        ok: true,
        type: HttpEventType.Response,
      } as HttpResponse<Object>;

      spyOn(relationshipManagerService, 'updateRelationship').and.returnValue(of(response));
      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.updateRelationshipDetails$.subscribe((result) => emits.push(result));

      actions$.next(ManageContractorsActions.updatedRelationshipDetails(request));

      expect(emits[0]).toEqual(ManageContractorsActions.updatedRelationshipDetailsFailure());
    });
  });

  describe('getPriceColumns$', () => {
    it('should return price columns with success, when status 200 ', () => {
      const request = { pageNumber: 1, pageSize: 100 };
      const distributorFilesService = TestBed.inject(DistributorFilesService);
      const response = {
        status: 200,
        body: mockPriceColumns,
      } as HttpResponse<Paginated<string>>;

      spyOn(distributorFilesService, 'getPriceColumns')
        .withArgs(request.pageNumber, request.pageSize)
        .and.returnValue(of(response));

      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.getPriceColumns$.subscribe((result) => emits.push(result));

      actions$.next(ManageContractorsActions.loadPriceColumns(request));

      expect(emits[0]).toEqual(ManageContractorsActions.loadPriceColumnsSuccess({ priceColumns: mockPriceColumns }));
    });

    it('should return empty price columns with success, when status 204 ', () => {
      const request = { pageNumber: 1, pageSize: 100 };
      const distributorFilesService = TestBed.inject(DistributorFilesService);
      const response = {
        status: 204,
        statusText: 'No Content',
        ok: true,
        type: HttpEventType.Response,
        body: mockPriceColumns,
      } as HttpResponse<Paginated<string>>;

      spyOn(distributorFilesService, 'getPriceColumns')
        .withArgs(request.pageNumber, request.pageSize)
        .and.returnValue(of(response));

      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.getPriceColumns$.subscribe((result) => emits.push(result));

      actions$.next(ManageContractorsActions.loadPriceColumns(request));

      expect(emits[0]).toEqual(ManageContractorsActions.loadPriceColumnsSuccess({ priceColumns: mockPriceColumns }));
    });

    it('should get price columns, but fails', () => {
      const request = { pageNumber: 1, pageSize: 100 };
      const distributorFilesService = TestBed.inject(DistributorFilesService);
      spyOn(distributorFilesService, 'getPriceColumns').and.returnValue(throwError('error'));
      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.getPriceColumns$.subscribe((result) => emits.push(result));

      actions$.next(ManageContractorsActions.loadPriceColumns(request));

      expect(emits[0]).toEqual(ManageContractorsActions.loadPriceColumnsFailure());
    });
  });

  describe('triggerLoadGetPrices$', () => {
    it('should trigger load get prices on edit relationship dialog open', () => {
      const editPopupRequest = <EditPopupRequest>{
        flag: true,
      };
      const request = { pageNumber: 1, pageSize: 100 };
      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.triggerLoadGetPrices$.subscribe((result) => emits.push(result));
      actions$.next(ManageContractorsActions.openEditPopUp({ editPopupRequest }));

      expect(emits[0]).toEqual(
        ManageContractorsActions.loadPriceColumns({
          pageNumber: request.pageNumber,
          pageSize: request.pageSize,
        })
      );
    });
  });

  describe('getDistributorUsers$', () => {
    it('should return distributor users with success, when status 200', () => {
      const request = { pageNumber: 1, pageSize: 100 };
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      const response = {
        status: 200,
        body: mockDistributorUsersResponse,
      } as HttpResponse<Paginated<DistributorUserResponseModel>>;

      spyOn(relationshipManagerService, 'getDistributorUsers')
        .withArgs(request.pageNumber, request.pageSize)
        .and.returnValue(of(response));

      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.getDistributorUsers$.subscribe((result) => emits.push(result));
      actions$.next(ManageContractorsActions.loadDistributorUsers(request));

      expect(emits[0]).toEqual(
        ManageContractorsActions.loadDistributorUsersSuccess({ distributorUsers: mockDistributorUsersResponse })
      );
    });

    it('should return distributor users with failure, when status 204', () => {
      const request = { pageNumber: 1, pageSize: 100 };
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      const response = {
        status: 204,
        body: mockDistributorUsersResponse,
      } as HttpResponse<Paginated<DistributorUserResponseModel>>;

      spyOn(relationshipManagerService, 'getDistributorUsers')
        .withArgs(request.pageNumber, request.pageSize)
        .and.returnValue(of(response));

      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.getDistributorUsers$.subscribe((result) => emits.push(result));
      actions$.next(ManageContractorsActions.loadDistributorUsers(request));

      expect(emits[0]).toEqual(
        ManageContractorsActions.loadDistributorUsersFailure({ errorMessage: 'No users were found' })
      );
    });

    it('should get distributor users, but fails', () => {
      const request = { pageNumber: 1, pageSize: 100 };
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      spyOn(relationshipManagerService, 'getDistributorUsers').and.returnValue(throwError('error'));
      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.getDistributorUsers$.subscribe((result) => emits.push(result));

      actions$.next(ManageContractorsActions.loadDistributorUsers(request));

      expect(emits[0]).toEqual(
        ManageContractorsActions.loadDistributorUsersFailure({ errorMessage: 'Failed to load users' })
      );
    });
  });

  describe('getDistributorContacts$', () => {
    it('should return distributor contacts with success, when status 200', () => {
      const request = { pageNumber: 1, pageSize: 100, relationshipId: 'testId' };
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      const response = {
        status: 200,
        body: mockDistributorContactsResponse,
      } as HttpResponse<Paginated<DistributorContactModel>>;

      spyOn(relationshipManagerService, 'getDistributorContacts')
        .withArgs(request.pageNumber, request.pageSize, request.relationshipId)
        .and.returnValue(of(response));

      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.getDistributorContacts$.subscribe((result) => emits.push(result));
      actions$.next(ManageContractorsActions.loadDistributorContacts(request));

      expect(emits[0]).toEqual(
        ManageContractorsActions.loadDistributorContactsSuccess({
          distributorContacts: mockDistributorContactsResponse,
        })
      );
    });

    it('should return distributor contacts with failure, when status 204', () => {
      const request = { pageNumber: 1, pageSize: 100, relationshipId: 'testId' };
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      const response = {
        status: 204,
        body: mockDistributorContactsResponse,
      } as HttpResponse<Paginated<DistributorContactModel>>;

      spyOn(relationshipManagerService, 'getDistributorContacts')
        .withArgs(request.pageNumber, request.pageSize, request.relationshipId)
        .and.returnValue(of(response));

      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.getDistributorContacts$.subscribe((result) => emits.push(result));
      actions$.next(ManageContractorsActions.loadDistributorContacts(request));

      expect(emits[0]).toEqual(
        ManageContractorsActions.loadDistributorContactsFailure({ errorMessage: 'No distributor contacts were found' })
      );
    });

    it('should get price columns, but fails', () => {
      const request = { pageNumber: 1, pageSize: 100, relationshipId: 'testId' };

      const relationshipManagerService = TestBed.inject(RelationshipManagerService);
      spyOn(relationshipManagerService, 'getDistributorContacts').and.returnValue(throwError('error'));

      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.getDistributorContacts$.subscribe((result) => emits.push(result));

      actions$.next(ManageContractorsActions.loadDistributorContacts(request));

      expect(emits[0]).toEqual(
        ManageContractorsActions.loadDistributorContactsFailure({ errorMessage: 'Failed to load distributor contacts' })
      );
    });
  });

  describe('updateDistributorContacts$', () => {
    const mockContactData = {
      RelationshipId: 'testRelationship',
      DistributorUserId: 'testDistributorId',
      NotifyOfRequests: false,
      AttachAnalysisToNotification: false,
    };

    it('should update distributor contacts with  success', () => {
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);

      const response = {
        status: 204,
        statusText: 'No Content',
        ok: true,
        type: HttpEventType.Response,
      } as HttpResponse<Object>;

      spyOn(relationshipManagerService, 'updateDistributorContacts').and.returnValue(of(response));
      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.updateDistributorContacts$.subscribe((result) => emits.push(result));

      actions$.next(
        ManageContractorsActions.updateDistributorContacts({
          contact: mockDistributorUser,
          relationshipId: mockContactData.RelationshipId,
        })
      );

      expect(emits[0]).toEqual(ManageContractorsActions.updateDistributorContactsSuccess());
      expect(relationshipManagerService.updateDistributorContacts).toHaveBeenCalledWith(
        mockDistributorUser,
        mockContactData.RelationshipId
      );
    });

    it('should return a update distributor contacts failure', () => {
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);

      spyOn(relationshipManagerService, 'updateDistributorContacts').and.returnValue(throwError('error'));
      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.updateDistributorContacts$.subscribe((result) => emits.push(result));

      actions$.next(
        ManageContractorsActions.updateDistributorContacts({
          contact: mockDistributorUser,
          relationshipId: mockContactData.RelationshipId,
        })
      );

      expect(emits[0]).toEqual(
        ManageContractorsActions.updateDistributorContactsFailure({
          errorMessage: 'Failed to update distributor contacts',
        })
      );
    });
  });

  describe('updateDistributorContact', () => {
    const mockContactId = 'testId';
    const mockDistributorContactOperation: DistributorContactOperationsModel = {
      op: 'replace',
      value: 'True',
      path: `/details/${DistributorSettings.AttachAnalysisToNotification}`,
    };

    it('should update distributor contact with success', () => {
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);

      const response = {
        status: 204,
        statusText: 'No Content',
        ok: true,
        type: HttpEventType.Response,
      } as HttpResponse<Object>;

      spyOn(relationshipManagerService, 'updateDistributorContact').and.returnValue(of(response));
      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.updateDistributorContact$.subscribe((result) => emits.push(result));

      actions$.next(
        ManageContractorsActions.updateDistributorContact({
          updatedSettings: [
            {
              contactId: mockContactId,
              operation: mockDistributorContactOperation,
            },
          ],
        })
      );

      expect(emits[0]).toEqual(ManageContractorsActions.updateDistributorContactSuccess());
      expect(relationshipManagerService.updateDistributorContact).toHaveBeenCalledWith(
        mockContactId,
        mockDistributorContactOperation
      );
    });

    it('should return a update distributor contacts failure', () => {
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);

      spyOn(relationshipManagerService, 'updateDistributorContact').and.returnValue(throwError('error'));
      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.updateDistributorContact$.subscribe((result) => emits.push(result));

      actions$.next(
        ManageContractorsActions.updateDistributorContact({
          updatedSettings: [
            {
              contactId: mockContactId,
              operation: mockDistributorContactOperation,
            },
          ],
        })
      );

      expect(emits[0]).toEqual(
        ManageContractorsActions.updateDistributorContactFailure({
          errorMessage: 'Failed to update distributor contact',
        })
      );
    });
  });

  describe('deleteDistributorContact', () => {
    const mockContactIds = ['id1'];

    it('should delete distributor contact with  success', () => {
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);

      const response = {
        status: 204,
        statusText: 'No Content',
        ok: true,
        type: HttpEventType.Response,
      } as HttpResponse<Object>;

      spyOn(relationshipManagerService, 'deleteDistributorContact').and.returnValue(of(response));
      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.deleteDistributorContact$.subscribe((result) => emits.push(result));

      actions$.next(
        ManageContractorsActions.deleteDistributorContact({
          contactIds: mockContactIds,
        })
      );

      expect(emits[0]).toEqual(ManageContractorsActions.deleteDistributorContactSuccess());
      expect(relationshipManagerService.deleteDistributorContact).toHaveBeenCalledWith(mockContactIds[0]);
    });

    it('should return a delete distributor contacts failure', () => {
      const relationshipManagerService = TestBed.inject(RelationshipManagerService);

      spyOn(relationshipManagerService, 'deleteDistributorContact').and.returnValue(throwError('error'));
      const effects = TestBed.inject(ManageContractorsEffects);
      const emits = [];
      effects.deleteDistributorContact$.subscribe((result) => emits.push(result));

      actions$.next(
        ManageContractorsActions.deleteDistributorContact({
          contactIds: mockContactIds,
        })
      );

      expect(emits[0]).toEqual(
        ManageContractorsActions.deleteDistributorContactFailure({
          errorMessage: 'Failed to delete distributor contact',
        })
      );
    });
  });
});
