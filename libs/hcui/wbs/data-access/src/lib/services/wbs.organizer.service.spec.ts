import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { OrganizerClient } from './organizer.client';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import * as TC from 'trimble-connect-sdk';
import { WbsOrganizerService } from './wbs.organizer.service';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import {
  ChangeNodeRequest,
  ChangesetOptions,
  CreateNodeRequest,
  CreateTreeRequest,
  ListNodesResponse,
  ListTreesResponse,
  NodeResponse,
  OrgChangesetRequest,
  OrgChangesetResponseInline,
  TreeResponse,
} from 'trimble-connect-sdk';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { using } from 'jasmine-test-cases';
import { from, of, throwError } from 'rxjs';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoService } from '@ngneat/transloco';
import { WbsTreeToCreate } from './../models/wbsTreeToCreate';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { CONNECT_ECOM_URI, ORGANIZER_URI } from '@hcworkspace/hcui/wbs/tokens';

describe('WbsOrganizerService', () => {
  const orgClientStub: OrganizerClient = <any>{
    config: {},
    createTree() {},
    listNodes() {},
    createNode() {},
    listTrees() {},
    changeset() {},
  };

  const logsFacade: LogsFacade = <any>{
    saveLog() {},
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        HttpClientTestingModule
      ],
      providers: [
        WbsOrganizerService,
        { provide: ENVIRONMENT_TYPE, useFactory: () => 'test' },
        { provide: ORGANIZER_URI, useFactory: () => 'https://org-test.uri.com/v1' },
        { provide: CONNECT_ECOM_URI, useFactory: () => 'https://ecom.connect.test.com' },
        { provide: OrganizerClient, useFactory: () => orgClientStub },
        { provide: LogsFacade, useFactory: () => logsFacade },
      ],
    })
  );

  it('should be created', () => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    expect(service).toBeTruthy();
  });

  it('createCustomerForest should call createTreeWithRetry() using "forestId_environmentType" as forestName', () => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
    const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
    orgClient.config.credentials = { token: '12345' };

    const environmentType = TestBed.inject(ENVIRONMENT_TYPE);

    const WBS_FOREST = 'testWbsForest_987';
    const resultResponse: TC.ServiceResponse<WbsTreeResponse> = <any>{
      data: {
        forestId: `${WBS_FOREST}_${environmentType}`,
      },
      response: {},
    };

    const serviceSpy = spyOn(service, 'createTreeWithRetry').and.returnValue(from(Promise.resolve(resultResponse)));
    const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

    const wbsTreeToCreate: WbsTreeToCreate = {
      forestId: '',
      id: '3',
      treeName: 'Work Breakdown',
      accountPolicyClaim: 'accounIdClaim',
    };
    service.createCustomerForest(WBS_FOREST, wbsTreeToCreate).subscribe((serviceResponse) => {
      expect(serviceResponse).toBeTruthy();
      expect(serviceResponse).toEqual(resultResponse);
    });

    expect(serviceSpy).toHaveBeenCalledTimes(1);
    expect(logsFacadeSpy).not.toHaveBeenCalled();
  });

  using.cases(null, undefined).it('createCustomerForest should throw error when token is not valid', (tokenValue) => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    const logsFacade: LogsFacade = TestBed.inject(LogsFacade);

    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
    orgClient.config.credentials = { token: tokenValue };

    const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

    const translocoService = TestBed.inject(TranslocoService);
    const fakeError = 'Failed to authenticate with Work Breakdown repository';
    spyOn(translocoService, 'translate').and.returnValue(fakeError);

    const wbsTreeToCreate: WbsTreeToCreate = {
      forestId: '',
      id: '3',
      treeName: 'Work Breakdown',
      accountPolicyClaim: 'accounIdClaim',
    };
    expect(() => service.createCustomerForest('forestId1001', wbsTreeToCreate)).toThrowError(fakeError);

    expect(logsFacadeSpy).toHaveBeenCalledTimes(1);
  });

  using
    .cases(null, undefined)
    .it('createCustomerForest should throw error when credentials are not valid', (credentials) => {
      const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);

      const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
      orgClient.config.credentials = credentials;

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to authenticate with Work Breakdown repository';
      spyOn(translocoService, 'translate').and.returnValue(fakeError);

      const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

      const wbsTreeToCreate: WbsTreeToCreate = {
        forestId: '',
        id: '3',
        treeName: 'Work Breakdown',
        accountPolicyClaim: 'accounIdClaim',
      };
      expect(() => service.createCustomerForest('forestId1000', wbsTreeToCreate)).toThrowError(fakeError);

      expect(logsFacadeSpy).toHaveBeenCalledTimes(1);
    });

  using.cases(null, undefined).it('createCustomerForest should throw error when treeId is not defined', (treeId) => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);

    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
    orgClient.config.credentials = { token: '12345' };

    const translocoService = TestBed.inject(TranslocoService);
    const fakeError = 'Work Breakdown data reference category not defined';
    spyOn(translocoService, 'translate').and.returnValue(fakeError);

    const wbsTreeToCreate: WbsTreeToCreate = {
      forestId: '',
      id: treeId,
      treeName: 'Work Breakdown',
      accountPolicyClaim: 'accounIdClaim',
    };
    expect(() => service.createCustomerForest('testForestId', wbsTreeToCreate)).toThrowError(fakeError);
  });

  it('listNodes should list all nodes based on forest and tree id', fakeAsync(() => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    const forestId = 'testForest';
    const treeId = 'testtreeId';
    const nodes = [
      <WbsNode>{
        forestId: forestId,
        treeId: treeId,
        nodeName: 'testNodeName',
        id: 'testNodeId',
      },
    ];
    const expectedServiceResponse: TC.ServiceResponse<ListNodesResponse> = <any>{
      data: { items: nodes },
      response: <any>{ ok: true, status: 200, statusText: 'OK' },
    };

    const orgClientSpy = spyOn(orgClient, 'listNodes').and.returnValue(Promise.resolve(expectedServiceResponse));
    const deletedNodes = false;

    const results = [];
    service.listNodes(forestId, treeId, deletedNodes).subscribe((serviceResponse) => {
      results.push(serviceResponse);
    });
    tick();

    expect(results[0]).toEqual(expectedServiceResponse);
    expect(orgClientSpy).toHaveBeenCalledTimes(1);
    expect(orgClientSpy).toHaveBeenCalledWith(forestId, treeId, <any>{ deleted: deletedNodes, fields: 'metadata', top: 500 });
  }));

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

  it('listTrees should list all trees based on forest id', fakeAsync(() => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    const forestId = 'testForest';
    const treeId = 'testtreeId';
    const trees = [
      <any>{
        forestId: forestId,
        id: treeId,
      },
    ];
    const expectedServiceResponse: TC.ServiceResponse<ListTreesResponse> = <any>{
      data: { items: trees },
      response: <any>{ ok: true, status: 200, statusText: 'OK' },
    };

    const orgClientSpy = spyOn(orgClient, 'listTrees').and.returnValue(Promise.resolve(expectedServiceResponse));

    const results = [];
    service.listTrees(forestId).subscribe((serviceResponse) => {
      results.push(serviceResponse);
    });
    tick();

    expect(results[0]).toEqual(expectedServiceResponse);
    expect(orgClientSpy).toHaveBeenCalledTimes(1);
    expect(orgClientSpy).toHaveBeenCalledWith(forestId, <any>{ top: 500 });
  }));

  it('createTree should create a new tree using forestId, treeId, treeName and accountPolicyClaim parameters', fakeAsync(() => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
    orgClient.config.credentials = { token: '12345' };

    const forestId = 'testForest';
    const treeId = 'testtreeId';
    const treeName = 'testreename';
    const accountPolicyClaim = 'test_account';
    const newTree: WbsTreeResponse = <any>{
      id: treeId,
      name: treeName,
      policy: {
        statements: [
          {
            effect: 'Allow',
            principal: `account:${accountPolicyClaim}`,
            action: '*',
            resource: '*',
          },
        ],
      },
    };
    const expectedServiceResponse: TC.ServiceResponse<TreeResponse> = <any>{
      data: newTree,
      response: <any>{ ok: true, status: 200, statusText: 'OK' },
    };

    const orgClientSpy = spyOn(orgClient, 'createTree').and.returnValue(Promise.resolve(expectedServiceResponse));

    const results = [];
    const wbsTreeToCreate: WbsTreeToCreate = {
      forestId: forestId,
      id: treeId,
      treeName: treeName,
      accountPolicyClaim: accountPolicyClaim,
    };
    service.createTree(wbsTreeToCreate).subscribe((result) => {
      results.push(result);
    });
    tick();

    expect(results[0]).toEqual(expectedServiceResponse);
    expect(orgClientSpy).toHaveBeenCalledTimes(1);

    const expectedTreeRequest: CreateTreeRequest = {
      id: treeId,
      type: 'MEP Estimation WBS',
      name: treeName,
      policy: {
        statements: [
          {
            effect: 'Allow',
            principal: `account:${accountPolicyClaim}`,
            action: '*',
            resource: '*',
          },
        ],
      },
    };
    expect(orgClientSpy).toHaveBeenCalledWith(forestId, expectedTreeRequest);
  }));

  it('createTreeWithRetry should create a new tree using forestId, treeId, treeName and accountPolicyClaim parameters', fakeAsync(() => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
    orgClient.config.credentials = { token: '12345' };

    const forestId = 'testForest';
    const treeId = 'testtreeId';
    const treeName = 'testreename';
    const accountPolicyClaim = 'test_account';
    const newTree: WbsTreeResponse = <any>{
      id: treeId,
      name: treeName,
      policy: {
        statements: [
          {
            effect: 'Allow',
            principal: `account:${accountPolicyClaim}`,
            action: '*',
            resource: '*',
          },
        ],
      },
    };
    const expectedServiceResponse: TC.ServiceResponse<TreeResponse> = <any>{
      data: newTree,
      response: <any>{ ok: true, status: 200, statusText: 'OK' },
    };

    const orgClientSpy = spyOn(orgClient, 'createTree').and.returnValue(Promise.resolve(expectedServiceResponse));

    const results = [];
    const wbsTreeToCreate: WbsTreeToCreate = {
      forestId: forestId,
      id: treeId,
      treeName: treeName,
      accountPolicyClaim: accountPolicyClaim,
    };
    service.createTreeWithRetry(wbsTreeToCreate).subscribe((result) => {
      results.push(result);
    });
    tick();

    expect(results[0]).toEqual(expectedServiceResponse);
    expect(orgClientSpy).toHaveBeenCalledTimes(1);

    const expectedTreeRequest: CreateTreeRequest = {
      id: treeId,
      type: 'MEP Estimation WBS',
      name: treeName,
      policy: {
        statements: [
          {
            effect: 'Allow',
            principal: `account:${accountPolicyClaim}`,
            action: '*',
            resource: '*',
          },
        ],
      },
    };
    expect(orgClientSpy).toHaveBeenCalledWith(forestId, expectedTreeRequest);
  }));

  it('createTreeWithRetry should call refreshConnectActivations, refreshClaimsCache and throw retry boolean error set to true when there is already an existing tree with the provided id', () => {
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
    orgClient.config.credentials = { token: '12345' };

    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    const createTreeSpy = spyOn(service, 'createTree').and.returnValue(throwError(<any>{ response: { status: 409 } }));
    const refreshActivationsSpy = spyOn(service, 'refreshConnectActivations').and.returnValue(of(<any>{}));
    const refreshCacheSpy = spyOn(service, 'refreshClaimsCache').and.returnValue(of(<any>{}));

    const errors = [];
    const wbsTreeToCreate: WbsTreeToCreate = {
      forestId: 'testForest',
      id: 'testtreeId',
      treeName: 'testreename',
      accountPolicyClaim: 'test_account',
    };
    service.createTreeWithRetry(wbsTreeToCreate).subscribe({
      error: (result) => {
        errors.push(result);
      },
    });

    expect(errors[0]).toEqual(<any>{ retry: true });
    expect(createTreeSpy).toHaveBeenCalledTimes(1);
    expect(refreshActivationsSpy).toHaveBeenCalledTimes(1);
    expect(refreshCacheSpy).toHaveBeenCalledTimes(1);
  });

  it('createTreeWithRetry should rethrow error in case the error does not have the 409 status code', () => {
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
    orgClient.config.credentials = { token: '12345' };

    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    const expectedError = <any>{ response: { status: 500 } };
    const createTreeSpy = spyOn(service, 'createTree').and.returnValue(throwError(expectedError));
    const refreshActivationsSpy = spyOn(service, 'refreshConnectActivations');
    const refreshCacheSpy = spyOn(service, 'refreshClaimsCache');

    const errors = [];
    const wbsTreeToCreate: WbsTreeToCreate = {
      forestId: 'testForest',
      id: 'testtreeId',
      treeName: 'testreename',
      accountPolicyClaim: 'test_account',
    };
    service.createTreeWithRetry(wbsTreeToCreate).subscribe({
      error: (result) => {
        errors.push(result);
      },
    });

    expect(errors[0]).toEqual(expectedError);
    expect(createTreeSpy).toHaveBeenCalledTimes(1);
    expect(refreshActivationsSpy).not.toHaveBeenCalled();
    expect(refreshCacheSpy).not.toHaveBeenCalled();
  });

  it('listNodesWithRetry should list all nodes based on forest and tree id', fakeAsync(() => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    const forestId = 'testForest';
    const treeId = 'testtreeId';
    const nodes = [
      <WbsNode>{
        forestId: forestId,
        treeId: treeId,
        nodeName: 'testNodeName',
        id: 'testNodeId',
      },
    ];
    const expectedServiceResponse: TC.ServiceResponse<ListNodesResponse> = <any>{
      data: { items: nodes },
      response: <any>{ ok: true, status: 200, statusText: 'OK' },
    };
    const orgClientSpy = spyOn(orgClient, 'listNodes').and.returnValue(Promise.resolve(expectedServiceResponse));
    const deletedNodes = false;

    const results = [];
    service.listNodesWithRetry(forestId, treeId, deletedNodes).subscribe((serviceResponse) => {
      results.push(serviceResponse);
    });
    tick();

    expect(results[0]).toEqual(expectedServiceResponse);
    expect(orgClientSpy).toHaveBeenCalledTimes(1);
    expect(orgClientSpy).toHaveBeenCalledWith(forestId, treeId, <any>{ deleted: deletedNodes, fields: 'metadata', top: 500 });
  }));

  it('listNodesWithRetry should call refreshConnectActivations, refreshClaimsCache and throw retry boolean error set to true when the user does not have access to list the nodes for the specified tree', () => {
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
    orgClient.config.credentials = { token: '12345' };

    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    const createTreeSpy = spyOn(service, 'listNodes').and.returnValue(throwError(<any>{ response: { status: 403 } }));
    const refreshActivationsSpy = spyOn(service, 'refreshConnectActivations').and.returnValue(of(<any>{}));
    const refreshCacheSpy = spyOn(service, 'refreshClaimsCache').and.returnValue(of(<any>{}));

    const errors = [];
    service.listNodesWithRetry('testForest', 'testtreeId', false).subscribe({
      error: (result) => {
        errors.push(result);
      },
    });

    expect(errors[0]).toEqual(<any>{ retry: true });
    expect(createTreeSpy).toHaveBeenCalledTimes(1);
    expect(refreshActivationsSpy).toHaveBeenCalledTimes(1);
    expect(refreshCacheSpy).toHaveBeenCalledTimes(1);
  });

  it('listNodesWithRetry should rethrow error in case the error does not have the 403 status code', () => {
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
    orgClient.config.credentials = { token: '12345' };

    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    const expectedError = <any>{ response: { status: 500 } };
    const createTreeSpy = spyOn(service, 'listNodes').and.returnValue(throwError(expectedError));
    const refreshActivationsSpy = spyOn(service, 'refreshConnectActivations');
    const refreshCacheSpy = spyOn(service, 'refreshClaimsCache');

    const errors = [];
    service.listNodesWithRetry('testForest', 'testtreeId', false).subscribe({
      error: (result) => {
        errors.push(result);
      },
    });

    expect(errors[0]).toEqual(expectedError);
    expect(createTreeSpy).toHaveBeenCalledTimes(1);
    expect(refreshActivationsSpy).not.toHaveBeenCalled();
    expect(refreshCacheSpy).not.toHaveBeenCalled();
  });

  it('refreshClaimsCache should make a GET request to refresh claims cache', () => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    service.refreshClaimsCache().subscribe();

    const organizerURI = TestBed.inject(ORGANIZER_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const requestCache = httpTestingController.expectOne(`${organizerURI}/me?refresh=true`);
    expect(requestCache.request.method).toEqual('GET');
  });

  it('refreshConnectActivations should make a GET request to get user activations', () => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    service.refreshConnectActivations().subscribe();

    const connectEcomURI = TestBed.inject(CONNECT_ECOM_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const requestActivations = httpTestingController.expectOne(`${connectEcomURI}/activations?refresh=true`);
    expect(requestActivations.request.method).toEqual('GET');
  });

  it('bulkUpdateNodes should call changeset() and set the metadata of ChangeNodeRequest when isDefaultNodeCopy is falsy', fakeAsync(() => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    const forestId = 'testForest';
    const treeId = 'testtreeId';
    const wbsNode: WbsNode = {
      forestId: 'forestId',
      treeId: 'treeId',
      id: 'nodeId',
      nodeName: 'Level 1',
      deleted: true,
    };

    const nodesResponse: NodeResponse = <any>{
      forestId: 'forestId',
      treeId: 'treeId',
      id: wbsNode.id,
      name: wbsNode.nodeName,
      deleted: wbsNode.deleted,
    };
    const expectedServiceResponse: TC.ServiceResponse<OrgChangesetResponseInline> = <any>{
      data: { nodes: [nodesResponse] },
      response: <any>{ ok: true, status: 200, statusText: 'OK' },
    };

    const orgClientSpy = spyOn(orgClient, 'changeset').and.returnValue(Promise.resolve(expectedServiceResponse));

    const changeNodeRequestList: ChangeNodeRequest[] = [
      {
        id: wbsNode.id,
        name: wbsNode.nodeName,
        deleted: wbsNode.deleted,
      },
    ];
    const changesetRequest: OrgChangesetRequest = {
      nodes: changeNodeRequestList,
    };
    const params: ChangesetOptions = {
      fields: 'metadata',
    };

    const results = [];
    service.bulkUpdateNodes([wbsNode], forestId, treeId).subscribe((result) => {
      results.push(result);
    });
    tick();

    expect(results[0]).toEqual(expectedServiceResponse);
    expect(orgClientSpy).toHaveBeenCalledWith(forestId, treeId, changesetRequest, params);
  }));

  it('bulkUpdateNodes should call changeset() and not set the metadata of ChangeNodeRequest when isDefaultNodeCopy is true', fakeAsync(() => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    const forestId = 'testForest';
    const treeId = 'testtreeId';

    const wbsNode: WbsNode = {
      forestId: forestId,
      treeId: treeId,
      id: 'nodeId',
      nodeName: 'Level 1',
      deleted: true,
      isDefaultNodeCopy: true,
    };
    const nodesResponse: NodeResponse = <any>{
      forestId: 'forestId',
      treeId: 'treeId',
      id: wbsNode.id,
      name: wbsNode.nodeName,
      deleted: wbsNode.deleted,
      metadata: { isDefaultNodeCopy: wbsNode.isDefaultNodeCopy },
    };

    const expectedServiceResponse: TC.ServiceResponse<OrgChangesetResponseInline> = <any>{
      data: { nodes: [nodesResponse] },
      response: <any>{ ok: true, status: 200, statusText: 'OK' },
    };

    const orgClientSpy = spyOn(orgClient, 'changeset').and.returnValue(Promise.resolve(expectedServiceResponse));

    const changeNodeRequestList: ChangeNodeRequest[] = [
      {
        id: wbsNode.id,
        name: wbsNode.nodeName,
        deleted: wbsNode.deleted,
        metadata: { isDefaultNodeCopy: wbsNode.isDefaultNodeCopy },
      },
    ];
    const changesetRequest: OrgChangesetRequest = {
      nodes: changeNodeRequestList,
    };
    const params: ChangesetOptions = {
      fields: 'metadata',
    };

    const results = [];
    service.bulkUpdateNodes([wbsNode], forestId, treeId).subscribe((result) => {
      results.push(result);
    });
    tick();

    expect(results[0]).toEqual(expectedServiceResponse);
    expect(orgClientSpy).toHaveBeenCalledWith(forestId, treeId, changesetRequest, params);
  }));

  it('bulkUpdateNodes should call changeset() using "forestId_environmentType" as forestName', fakeAsync(() => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    const forestId = 'testForest';
    const treeId = 'testtreeId';

    const wbsNodes: WbsNode[] = [
      {
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'nodeId',
        nodeName: 'Level 1',
        deleted: true,
      },
    ];

    const nodes: NodeResponse[] = [
      <any>{
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'nodeId',
        nodeName: 'Level 1',
        deleted: true,
      },
    ];

    const expectedServiceResponse: TC.ServiceResponse<OrgChangesetResponseInline> = <any>{
      data: { nodes: nodes },
      response: <any>{ ok: true, status: 200, statusText: 'OK' },
    };

    const orgClientSpy = spyOn(orgClient, 'changeset').and.returnValue(Promise.resolve(expectedServiceResponse));

    const results = [];
    service.bulkUpdateNodes(wbsNodes, forestId, treeId).subscribe((result) => {
      results.push(result);
    });
    tick();

    expect(results[0]).toEqual(expectedServiceResponse);
    expect(orgClientSpy).toHaveBeenCalledTimes(1);
  }));
});
