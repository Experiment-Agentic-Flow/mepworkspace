import { TestBed } from "@angular/core/testing";
import { RelationshipManagerConfig } from "../config/relationship-manager.config";
import { HttpClientTestingModule, HttpTestingController } from "@angular/common/http/testing";
import { RelationshipManagerService } from "./relationship-manager.service";
import { CreateRelationshipRequest, UpdateRelationshipRequest } from "@hcworkspace/shared/content/distributor/management/model";

describe('RelationshipManagerService', () => {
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
})
