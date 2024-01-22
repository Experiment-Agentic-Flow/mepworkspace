import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { config } from 'rxjs';
import { DistributorService } from './distributor.service';
import { RelationshipManagerService } from './relationship-manager.service';
import { TestBed } from '@angular/core/testing';
import {
  DistributorContactOperationsModel,
  DistributorSettings,
  DistributorUserModel,
  DistributorUserResponseModel,
  Relationship,
  RelationshipResponse,
  RelationshipStatusEnum,
  UpdateRelationshipDetailsRequest
} from '@hcworkspace/sxui/manage-contractors/model';
import { Paginated } from '@hcworkspace/sxui/orders/model';
import { ContractorSummary } from 'libs/sxui/manage-contractors/model/src/lib/models/contractor-summary.model';
import { DistributorSummary } from 'libs/sxui/manage-contractors/model/src/lib/models/distributor.-summary.model';
import { RelationshipManagerConfig } from '@hcworkspace/shared/content/distributor/management/data-access';
import { HttpResponse } from '@angular/common/http';


describe('DistributorService', () => {
  let service: RelationshipManagerService;
  let httpTestingController: HttpTestingController;
  let mockDistributorSummary: DistributorSummary;
  let mockContractorSummary: ContractorSummary;
  let mockRelationshipResponse: RelationshipResponse;
  let mockRelationship: Relationship;
  let mockRelationships: Paginated<Relationship>;
  let mockDistributorUser: DistributorUserResponseModel;
  let mockDistributorContact: DistributorUserModel;
  let mockDistributorUsersResponse: Paginated<DistributorUserResponseModel>;
  let mockDistributorContactsResponse: Paginated<DistributorUserModel>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DistributorService, { provide: RelationshipManagerConfig, useFactory: () => config }]
    });
    service = TestBed.inject(RelationshipManagerService);
    httpTestingController = TestBed.inject(HttpTestingController);

    mockRelationshipResponse = {
      id: '3',
      distributor: mockDistributorSummary,
      contractor: mockContractorSummary,
      status: 'pending',
      statusUtc: '2020-10-10',
      details: []
    } as RelationshipResponse;

    mockRelationship = {
      relationship: mockRelationshipResponse,
      pricingEnabled: true,
      orderingEnabled: false,
      accountNumber: 12314,
      priceColumn: '100',
      contractorPointOfContact: '12'
    } as Relationship;

    mockRelationships = {
      items: [mockRelationship],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 100
    } as Paginated<Relationship>;
  });

  mockDistributorUser = { id: 1, name: 'User Name 1' };

  mockDistributorContact = {
    attachmentFlag: false,
    id: 1,
    imageSrc: '/assets/images/profile.svg',
    notificationFlag: false,
    userName: 'User Name 1'
  };

  mockDistributorUsersResponse = {
    items: [mockDistributorUser],
    itemCount: 1,
    totalPages: 1,
    totalItems: 1,
    pageNumber: 1,
    pageSize: 100
  };

  mockDistributorContactsResponse = {
    items: [mockDistributorContact],
    itemCount: 1,
    totalPages: 1,
    totalItems: 1,
    pageNumber: 1,
    pageSize: 100
  };

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getContractorDetails', () => {
    [
      { pageNumber: undefined, pageSize: undefined },
      { pageNumber: 1, pageSize: 100 }
    ].forEach(testData => {
      it('should get contractor details', () => {
        const config = TestBed.inject(RelationshipManagerConfig);
        config.relationshipManagerURI = 'http://relationshipManagerServiceUrl';
        let expectedUrl = `http://relationshipManagerServiceUrl/v1/distributors/relationships?PageNumber=${testData.pageNumber}&PageSize=${testData.pageSize}`;

        const results = [];

        if (testData.pageNumber === undefined && testData.pageSize === undefined) {
          expectedUrl = `http://relationshipManagerServiceUrl/v1/distributors/relationships?PageNumber=1&PageSize=100`;
        }


        service.getRelationships(testData.pageNumber, testData.pageSize, []).subscribe((result) => results.push(result));

        const request = httpTestingController.expectOne(expectedUrl);
        request.flush(mockRelationships);

        expect(results[0]).toEqual(mockRelationships);

        expect(request.request.method).toEqual('POST');
        expect(request.request.url).toEqual(expectedUrl);
        expect(request.request.body).toEqual({ distributorIds: [] });
      });
    });
  });

  describe('updateRelationship', () => {
    it('should update relationship details', () => {
      const config = TestBed.inject(RelationshipManagerConfig);
      const testRelationshipId = 'test1';
      const mockUpdateRelationshipOperation: UpdateRelationshipDetailsRequest = {
        op: '/add',
        path: '/status',
        value: RelationshipStatusEnum.Approved
      };
      config.relationshipManagerURI = 'http://relationshipManagerServiceUrl';
      let expectedUrl = `http://relationshipManagerServiceUrl/v1/distributors/relationships/${testRelationshipId}`;

      const results = [];

      service.updateRelationship(testRelationshipId, [mockUpdateRelationshipOperation]).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(expectedUrl);
      request.flush(true);

      expect(results[0]).toBeTruthy();

      expect(request.request.method).toEqual('PATCH');
      expect(request.request.url).toEqual(expectedUrl);
      expect(request.request.body).toEqual([mockUpdateRelationshipOperation]);
    });
  });

  describe('getDistributorUsers', () => {
    [{ pageNumber: undefined, pageSize: undefined },
      { pageNumber: 1, pageSize: 100 }].forEach((testCase) =>
      it('should get distributor users', () => {
        const config = TestBed.inject(RelationshipManagerConfig);
        config.relationshipManagerURI = 'http://relationshipManagerServiceUrl';

        let expectedUrl = `http://relationshipManagerServiceUrl/v1/distributorcontacts/distributorusers?PageNumber=${testCase.pageNumber}&PageSize=${testCase.pageSize}`;

        if (testCase.pageSize === undefined || testCase.pageNumber === undefined) {
          expectedUrl = `http://relationshipManagerServiceUrl/v1/distributorcontacts/distributorusers?PageNumber=1&PageSize=100`;
        }
        const mockHttpResponse = new HttpResponse(
          {
            status: 200,
            body: mockDistributorUsersResponse,
            url: 'http://relationshipManagerServiceUrl/v1/distributorcontacts/distributorusers?PageNumber=1&PageSize=100'
          });

        const results = [];

        service.getDistributorUsers(testCase.pageNumber, testCase.pageSize).subscribe((result) => results.push(result));

        const request = httpTestingController.expectOne(expectedUrl);
        request.flush(mockDistributorUsersResponse);

        expect(results[0]).toEqual(mockHttpResponse);
        expect(request.request.method).toEqual('GET');
        expect(request.request.url).toEqual(expectedUrl);
      })
    );
  });

  describe('getDistributorContacts', () => {
    [{ pageNumber: undefined, pageSize: undefined },
      { pageNumber: 1, pageSize: 100 }].forEach((testCase) =>
      it('should get distributor contacts', () => {
        const testRelationshipId = 'testId';
        const config = TestBed.inject(RelationshipManagerConfig);
        config.relationshipManagerURI = 'http://relationshipManagerServiceUrl';

        let expectedUrl = `http://relationshipManagerServiceUrl/v1/distributorcontacts?PageNumber=${testCase.pageNumber}&PageSize=${testCase.pageSize}&RelationshipId=${testRelationshipId}`;

        if (testCase.pageSize === undefined || testCase.pageNumber === undefined) {
          expectedUrl = `http://relationshipManagerServiceUrl/v1/distributorcontacts?PageNumber=1&PageSize=100&RelationshipId=testId`;
        }
        const mockHttpResponse = new HttpResponse(
          {
            status: 200,
            body: mockDistributorContactsResponse,
            url: 'http://relationshipManagerServiceUrl/v1/distributorcontacts?PageNumber=1&PageSize=100&RelationshipId=testId'
          });

        const results = [];

        service.getDistributorContacts(testCase.pageNumber, testCase.pageSize, testRelationshipId).subscribe((result) => results.push(result));

        const request = httpTestingController.expectOne(expectedUrl);
        request.flush(mockDistributorContactsResponse);

        expect(results[0]).toEqual(mockHttpResponse);
        expect(request.request.method).toEqual('GET');
        expect(request.request.url).toEqual(expectedUrl);
      })
    );
  });

  describe('updateDistributorContacts', () => {
    it('should update distributor contacts details', () => {
      const config = TestBed.inject(RelationshipManagerConfig);
      const relationshipId ='id1'
      config.relationshipManagerURI = 'http://relationshipManagerServiceUrl';
      let expectedUrl = `http://relationshipManagerServiceUrl/v1/distributorContacts`;
      const mockUserPayload = {
        RelationshipId: relationshipId,
        DistributorUserId: mockDistributorContact.id,
        NotifyOfRequests: mockDistributorContact.notificationFlag,
        AttachAnalysisToNotification: mockDistributorContact.attachmentFlag
      };
      const results = [];

      service.updateDistributorContacts(mockDistributorContact, relationshipId).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(expectedUrl);

      request.flush(true);

      expect(results[0]).toBeTruthy();

      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual(expectedUrl);
      expect(request.request.body).toEqual(mockUserPayload);
    });
  });

  describe('updateDistributorContact', () => {
    it('should update distributor contact', () => {
      const config = TestBed.inject(RelationshipManagerConfig);
      const testDistributorContactId = "testId";
      const mockUpdateRelationshipOperation: DistributorContactOperationsModel = {
        op: 'replace',
        path: DistributorSettings.NotifyOfRequests,
        value: 'True'
      };
      config.relationshipManagerURI = 'http://relationshipManagerServiceUrl';
      let expectedUrl = `http://relationshipManagerServiceUrl/v1/distributorcontacts/${testDistributorContactId}`;

      const results = [];

      service.updateDistributorContact(testDistributorContactId, mockUpdateRelationshipOperation).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(expectedUrl);
      request.flush(true);

      expect(results[0]).toBeTruthy();

      expect(request.request.method).toEqual('PATCH');
      expect(request.request.url).toEqual(expectedUrl);
      expect(request.request.body).toEqual([mockUpdateRelationshipOperation]);
    });
  });

  describe('deleteDistributorContact', () => {
    it('should delete distributor contact', () => {
      const config = TestBed.inject(RelationshipManagerConfig);
      const testDistributorContactId = "testId";
      config.relationshipManagerURI = 'http://relationshipManagerServiceUrl';
      let expectedUrl = `http://relationshipManagerServiceUrl/v1/distributorcontacts/${testDistributorContactId}`;

      const results = [];

      service.deleteDistributorContact(testDistributorContactId).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(expectedUrl);
      request.flush(true);

      expect(results[0]).toBeTruthy();

      expect(request.request.method).toEqual('DELETE');
      expect(request.request.url).toEqual(expectedUrl);
    });
  });
});
