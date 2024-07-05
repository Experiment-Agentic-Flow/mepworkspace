import { HttpClientTestingModule } from '@angular/common/http/testing';
import { OrganizerClient } from './organizer.client';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import * as TC from 'trimble-connect-sdk';
import { WbsOrganizerService } from './wbs.organizer.service';
import {
  CreateNodeRequest,
  NodeResponse
} from 'trimble-connect-sdk';
import { using } from 'jasmine-test-cases';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';

describe('WbsOrganizerService', () => {
  const orgClientStub: OrganizerClient = <any>{
    createNode() {},
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [
        WbsOrganizerService,
        { provide: OrganizerClient, useFactory: () => orgClientStub },
      ],
    })
  );

  it('should be created', () => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    expect(service).toBeTruthy();
  });

  using.cases([null], ['test-sdada']).it(
    'createNode should create a new node using a wbsNode as parameter',
    fakeAsync((id: string) => {
      const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
      const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

      const forestId = 'testForest';
      const treeId = 'testtreeId';
      const newNode: WbsNode = {
        forestId: forestId,
        treeId: treeId,
        nodeName: 'testNodeName',
        id: id,
      };
      const expectedServiceResponse: TC.ServiceResponse<NodeResponse> = <any>{
        data: { forestId: newNode.forestId, treeId: newNode.treeId, name: newNode.nodeName, id: id },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };

      const orgClientSpy = spyOn(orgClient, 'createNode').and.returnValue(Promise.resolve(expectedServiceResponse));

      const results = [];
      service.createNode(newNode).subscribe((result) => {
        results.push(result);
      });
      tick();

      expect(results[0]).toEqual(expectedServiceResponse);
      expect(orgClientSpy).toHaveBeenCalledTimes(1);
      const nodeRequest: CreateNodeRequest = {
        id: id,
        name: newNode.nodeName,
      };
      expect(orgClientSpy).toHaveBeenCalledWith(newNode.forestId, newNode.treeId, nodeRequest);
    })
  );
});
