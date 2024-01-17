import { TestBed, fakeAsync, tick } from "@angular/core/testing";
import { RelationshipManagerConfig } from "../config/relationship-manager.config";
import { HttpClientTestingModule, HttpTestingController } from "@angular/common/http/testing";
import { RelationshipManagerService } from "./relationship-manager.service";
import { CreateRelationshipRequest, Paginated, RelationshipResponse, RelationshipStatus, UpdateRelationshipRequest } from "@hcworkspace/shared/content/distributor/management/model";

describe('RelationshipManagerService', () => {

  const mockRelationships = {
    items : [
      {
        id: '1',
        distributor: {
          id: 'distributor-id-1',
          name: 'Distributor one',
          url: 'url-test'
        },
        contractor: {
          id: 'contractor-id-1',
          name: 'Contractor one',
          url: 'url-test'
        },
        status: RelationshipStatus.Approved,
        statusUtc: new Date(),
        erpVendorCode: '1234'
      },
      {
        id: '2',
        distributor: {
          id: 'distributor-id-2',
          name: 'Distributor two',
          url: 'url-test'
        },
        contractor: {
          id: 'contractor-id-2',
          name: 'Contractor two',
          url: 'url-test'
        },
        status: RelationshipStatus.SubmittedToDistributor,
        statusUtc: new Date(),
        erpVendorCode: '123'
      }
    ],
    itemCount: 2,
    totalPages: 1,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 1
  } as any;

  beforeEach(() => {
    const config: RelationshipManagerConfig = <any>{};

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        RelationshipManagerService,
        { provide: RelationshipManagerConfig, useFactory: () => config }
      ]
    });
  });

  it('should be created', () => {
    const relationshipManagerService = TestBed.inject(RelationshipManagerService);
    expect(relationshipManagerService).toBeTruthy();
  });

  describe('updateRelationship', () => {
    it('should update relationship', () => {
      const config: RelationshipManagerConfig = TestBed.inject(RelationshipManagerConfig);
        const relationshipId = '1';
        config.relationshipManagerURI = 'http://relationshipmanager';

        const httpTestingController = TestBed.inject(HttpTestingController);
        const subject = TestBed.inject(RelationshipManagerService);

        const results = [];

        const operations = [{op: 'add', path: '/erpVendorCode', value: 'newValue' }] as UpdateRelationshipRequest[]
        subject.updateRelationship(relationshipId, operations).subscribe((result) => results.push(result));

        const request = httpTestingController.expectOne(`http://relationshipmanager/v1/contractors/relationships/${relationshipId}`);
        request.flush(true);

        expect(results[0]).toBeTruthy();
        expect(request.request.method).toEqual('PATCH');
        expect(request.request.url).toEqual(`http://relationshipmanager/v1/contractors/relationships/${relationshipId}`);
    });
  });

  describe('createRelationship', () => {
    it('should create relationship succesfully', () => {
      const config: RelationshipManagerConfig = TestBed.inject(RelationshipManagerConfig);
      config.relationshipManagerURI = 'http://relationshipmanager';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(RelationshipManagerService);

      const results = [];
      const createRelationshipRequest = {
        accountNumber: 'accountNumber',
        distributorId: 'distributorId',
        message: 'message'
      } as CreateRelationshipRequest;

      subject.createRelationship(createRelationshipRequest).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne('http://relationshipmanager/v1/contractors/relationships');
      request.flush(true);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual('http://relationshipmanager/v1/contractors/relationships');
    });

    it('should receive an error on create relationship operation', () => {
      const config: RelationshipManagerConfig = TestBed.inject(RelationshipManagerConfig);
      config.relationshipManagerURI = 'http://relationshipmanager';

      const subject = TestBed.inject(RelationshipManagerService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const errors = [];
      const createRelationshipRequest = {
        accountNumber: 'accountNumber',
        distributorId: 'distributorId',
        message: 'message'
      } as CreateRelationshipRequest;

      subject.createRelationship(createRelationshipRequest).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const req = httpTestingController.expectOne('http://relationshipmanager/v1/contractors/relationships');
      const message = 'Server Error';
      const code = 401;
      req.flush(null, { status: code, statusText: message });

      expect(req.request.method).toEqual('POST');
      expect(req.request.url).toEqual('http://relationshipmanager/v1/contractors/relationships');
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
      httpTestingController.verify();
    });
  });

  describe('deleteRelaionship', () => {
    it('should delete relationship', () => {
      const relationshipId = '1';
      const config = TestBed.inject(RelationshipManagerConfig);
      config.relationshipManagerURI = 'http://relationshipmanager';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(RelationshipManagerService);

      const results = [];
      subject.deleteRelationship(relationshipId).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://relationshipmanager/v1/contractors/relationships/${relationshipId}`);
      request.flush(true);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('DELETE');
      expect(request.request.url).toEqual(`http://relationshipmanager/v1/contractors/relationships/${relationshipId}`);
    });
  });

  describe('getRelationships', () => {
    it('should return paginated relationships when was provided only pageNumber and pageSize', () => {
      const config = TestBed.inject(RelationshipManagerConfig);
      config.relationshipManagerURI = 'http://relationshipmanager';

      const pageNumber = 2;
      const pageSize = 10;
      const dummyRelationships: Paginated<RelationshipResponse> = <any>{
        items: mockRelationships,
        pageNumber: pageNumber,
        pageSize: pageSize
      };

      const relationshipManagerService: RelationshipManagerService = TestBed.inject(RelationshipManagerService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emits = [];
      relationshipManagerService.getRelationships(pageNumber, pageSize, '').subscribe((data) => {
        emits = data.items;
      });

      const req = httpTestingController.expectOne(`http://relationshipmanager/v1/contractors/relationships?PageNumber=${pageNumber}&PageSize=${pageSize}`);
      req.flush(dummyRelationships);
      expect(emits).toEqual(dummyRelationships.items);
      expect(req.request.method).toEqual('GET');
      httpTestingController.verify();
    });

    it('should provide an empty object when the response is 204 and has no response payload', () => {
      const config = TestBed.inject(RelationshipManagerConfig);
      config.relationshipManagerURI = 'http://relationshipmanager';

      const relationshipManagerService: RelationshipManagerService = TestBed.inject(RelationshipManagerService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emits = [];
      relationshipManagerService.getRelationships(1, 100, '').subscribe((data) => {
        emits = [];
      });

      const req = httpTestingController.expectOne('http://relationshipmanager/v1/contractors/relationships?PageNumber=1&PageSize=100');
      req.flush(null);
      expect(emits).toEqual([]);
      httpTestingController.verify();
    });

    it('should receive an error on getting relationships', () => {
      const config = TestBed.inject(RelationshipManagerConfig);
      config.relationshipManagerURI = 'http://relationshipmanager';

      const relationshipManagerService: RelationshipManagerService = TestBed.inject(RelationshipManagerService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const errors = [];
      relationshipManagerService.getRelationships(1, 100, '').subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const req = httpTestingController.expectOne('http://relationshipmanager/v1/contractors/relationships?PageNumber=1&PageSize=100');
      const message = 'Server Error';
      const code = 401;
      req.flush(null, { status: code, statusText: message });

      expect(req.request.method).toEqual('GET');
      expect(req.request.url).toEqual('http://relationshipmanager/v1/contractors/relationships?PageNumber=1&PageSize=100');
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
      httpTestingController.verify();
    });

    it('should retry the request ONCE when a timeout occurs on getting relationships', fakeAsync(() => {
      const config = TestBed.inject(RelationshipManagerConfig);
      config.relationshipManagerURI = 'http://relationshipmanager';

      const relationshipManagerService: RelationshipManagerService = TestBed.inject(RelationshipManagerService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const errors = [];
      relationshipManagerService.getRelationships(1, 100, '').subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      tick(15001); // First request timeout
      let requests = httpTestingController.match('http://relationshipmanager/v1/contractors/relationships?PageNumber=1&PageSize=100');
      expect(requests[0].cancelled).toBeTruthy();
      expect(requests[1]).toBeDefined();

      tick(15001); // Second request timeout
      requests = httpTestingController.match('http://relationshipmanager/v1/contractors/relationships?PageNumber=1&PageSize=100');
      expect(requests.length).toEqual(0);
      expect(errors.length).toEqual(1);
    }));

    it('should return paginated relationships when was provided pageNumber, pageSize and status', () => {
      const config = TestBed.inject(RelationshipManagerConfig);
      config.relationshipManagerURI = 'http://relationshipmanager';

      const dummyRelationships: Paginated<RelationshipResponse> = <any>{
        items: mockRelationships
      };
      const relationshipManagerService: RelationshipManagerService = TestBed.inject(RelationshipManagerService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emits = [];
      relationshipManagerService.getRelationships(1, 100, RelationshipStatus.Approved).subscribe((data) => {
        emits = data.items;
      });

      const req = httpTestingController.expectOne('http://relationshipmanager/v1/contractors/relationships?PageNumber=1&PageSize=100&Status=Approved');
      req.flush(dummyRelationships);
      expect(emits).toEqual(dummyRelationships.items);
      httpTestingController.verify();
    });
  });
})
