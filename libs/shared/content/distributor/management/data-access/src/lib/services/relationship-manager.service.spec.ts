import { TestBed } from "@angular/core/testing";
import { RelationshipManagerConfig } from "../config/relationship-manager.config";
import { HttpClientTestingModule, HttpTestingController } from "@angular/common/http/testing";
import { RelationshipManagerService } from "./relationship-manager.service";
import { UpdateRelationshipRequest } from "@hcworkspace/shared/content/distributor/management/model";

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
})
