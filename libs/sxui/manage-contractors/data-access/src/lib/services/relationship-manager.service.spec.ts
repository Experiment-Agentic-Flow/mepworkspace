import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { config } from 'rxjs';
import { DistributorService } from './distributor.service';
import { RelationshipManagerService } from './relationship-manager.service';
import { TestBed } from '@angular/core/testing';
import {
  Relationship,
  RelationshipResponse,
  RelationshipStatusEnum,
  UpdateRelationshipDetailsRequest
} from '@hcworkspace/sxui/manage-contractors/model';
import { Paginated } from '@hcworkspace/sxui/orders/model';
import { ContractorSummary } from 'libs/sxui/manage-contractors/model/src/lib/models/contractor-summary.model';
import { DistributorSummary } from 'libs/sxui/manage-contractors/model/src/lib/models/distributor.-summary.model';
import { RelationshipManagerConfig } from '@hcworkspace/shared/content/distributor/management/data-access';


describe('DistributorService', () => {
  let service: RelationshipManagerService;
  let httpTestingController: HttpTestingController;
  let mockDistributorSummary: DistributorSummary;
  let mockContractorSummary: ContractorSummary;
  let mockRelationshipResponse: RelationshipResponse;
  let mockRelationship: Relationship;
  let mockRelationships: Paginated<Relationship>;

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
});
