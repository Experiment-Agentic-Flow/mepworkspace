import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import {
  LayerNode,
  LayerTemplateTreeToCreate,
  LayerTemplateTreeToUpdate,
  LayerTreeResponse,
  LayerTreeToCreate,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockService } from 'ng-mocks';
import { from, of, take, throwError } from 'rxjs';
import * as TC from 'trimble-connect-sdk';
import { LayersConfig } from '../config/layersConfig';
import { LayersOrganizerService } from './layers-organizer.service';
import { OrganizerClient } from './organizer.client';

describe('LayersOrganizerService', () => {
  let mepToastService: MepToastService;
  let organizerClient: OrganizerClient;
  let layersConfig: LayersConfig;

  beforeEach(() => {
    layersConfig = {
      organizerURI: 'https://org-test.uri.com',
      environmentType: 'test',
      applicationName: 'applicationName',
      connectEcomURI: 'https://ecom.connect.test.com/',
    };

    mepToastService = MockService(MepToastService);
    spyOnAllFunctions(mepToastService);

    organizerClient = MockService(OrganizerClient, {
      config: {
        credentials: {
          token: '12345',
        },
      } as TC.Configuration,
    });

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        LayersOrganizerService,
        { provide: LayersConfig, useFactory: () => layersConfig },
        { provide: OrganizerClient, useValue: organizerClient },
        { provide: MepToastService, useFactory: () => mepToastService },
      ],
    });
  });

  it('should be created', () => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
    expect(service).toBeTruthy();
  });

  it('createTreeWithRetry should call createTree() using "forestId_environmentType" as forestName', () => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);

    const LAYERS_FOREST = 'testLayerForest_123';
    const resultResponse: TC.ServiceResponse<LayerTreeResponse> = <any>{
      data: {
        forestId: `${LAYERS_FOREST}_${layersConfig.environmentType}`,
      },
      response: {},
    };

    const createTreeSpy = jest.spyOn(service, 'createTree').mockReturnValue(from(Promise.resolve(resultResponse)));

    const layerTreeToCreate: LayerTreeToCreate = {
      forestId: '1',
      id: '3',
      treeName: 'MEP Layer',
      accountPolicyClaim: 'accountIdClaim',
    };
    service.createTreeWithRetry(layerTreeToCreate).subscribe((serviceResponse) => {
      expect(serviceResponse).toBeTruthy();
      expect(serviceResponse).toEqual(resultResponse);
    });

    expect(createTreeSpy).toHaveBeenCalledTimes(1);
    expect(mepToastService.error).not.toHaveBeenCalled();
  });

  test.each([null, undefined])('createTreeWithRetry should throw error when token is not valid', (tokenValue) => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);

    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
    orgClient.config.credentials = { token: tokenValue };

    const fakeError = 'requestAuthenticateWithLayersFailed';

    const layerTreeToCreate: LayerTreeToCreate = {
      forestId: '',
      id: '3',
      treeName: 'MEP Layers',
      accountPolicyClaim: 'accountIdClaim',
    };

    expect(() => service.createTreeWithRetry(layerTreeToCreate)).toThrow(fakeError);
    expect(mepToastService.error).toHaveBeenCalledTimes(1);
  });

  it('listNodes should list all nodes based on forest and tree id', fakeAsync(() => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    const forestId = 'testForest';
    const treeId = 'testTreeId';
    const nodes = [
      <LayerNode>{
        forestId: forestId,
        treeId: treeId,
        nodeName: 'testNodeName',
        id: 'testNodeId',
      },
    ];
    const expectedServiceResponse: TC.ServiceResponse<TC.ListNodesResponse> = <any>{
      data: { items: nodes },
      response: <any>{ ok: true, status: 200, statusText: 'OK' },
    };

    const orgClientSpy = jest.spyOn(orgClient, 'listNodes').mockReturnValue(Promise.resolve(expectedServiceResponse));
    const deletedNodes = false;

    const results = [];
    service.listNodes(forestId, treeId, deletedNodes).subscribe((serviceResponse) => {
      results.push(serviceResponse);
    });
    tick();

    expect(results[0]).toEqual(expectedServiceResponse);
    expect(orgClientSpy).toHaveBeenCalledTimes(1);
    expect(orgClientSpy).toHaveBeenCalledWith(forestId, treeId, <any>{
      deleted: deletedNodes,
      fields: 'metadata',
      top: 500,
    });
  }));

  it('bulkUpdateNodes should update all nodes based on forest and tree id', fakeAsync(() => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    const nodesRequests = <any>[
      {
        id: 'node-id',
        deleted: false,
        name: 'node-name',
        metadata: { styleReferenceId: 'style-id' },
      },
    ];
    const nodes = [
      <LayerNode>{
        forestId: 'forest-id',
        treeId: 'tree-id',
        nodeName: 'node-name',
        id: 'node-id',
        deleted: false,
        metadata: { styleReferenceId: 'style-id' },
      },
    ];
    const expectedServiceResponse: TC.ServiceResponse<TC.OrgChangesetResponseInline> = <any>{
      data: { items: nodes },
      response: <any>{ ok: true, status: 200, statusText: 'OK' },
    };

    const orgClientSpy = jest.spyOn(orgClient, 'changeset').mockReturnValue(Promise.resolve(expectedServiceResponse));

    const results = [];
    service.bulkUpdateNodes(nodes, 'forest-id', 'tree-id').subscribe((serviceResponse) => {
      results.push(serviceResponse);
    });
    tick();

    expect(results[0]).toEqual(expectedServiceResponse);
    expect(orgClientSpy).toHaveBeenCalledTimes(1);
    expect(orgClientSpy).toHaveBeenCalledWith(
      'forest-id',
      'tree-id',
      <any>{
        nodes: nodesRequests,
      },
      { fields: 'metadata' }
    );
  }));

  it('createNode should create a new node using a layerNode as parameter', fakeAsync(() => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    const forestId = 'testForest';
    const treeId = 'testtreeId';
    const newNode: LayerNode = {
      forestId: forestId,
      treeId: treeId,
      nodeName: 'testNodeName',
      id: null,
      metadata: {
        styleReferenceId: 'style-id',
      },
    };
    const expectedServiceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
      data: { forestId: newNode.forestId, treeId: newNode.treeId, name: newNode.nodeName, id: '1232-sdada' },
      response: <any>{ ok: true, status: 200, statusText: 'OK' },
    };

    const orgClientSpy = jest.spyOn(orgClient, 'createNode').mockReturnValue(Promise.resolve(expectedServiceResponse));

    const results = [];
    service.createNode(newNode).subscribe((result) => {
      results.push(result);
    });
    tick();

    expect(results[0]).toEqual(expectedServiceResponse);
    expect(orgClientSpy).toHaveBeenCalledTimes(1);
    const nodeRequest: TC.CreateNodeRequest = {
      id: null,
      name: newNode.nodeName,
      metadata: {
        styleReferenceId: 'style-id',
      },
    };
    expect(orgClientSpy).toHaveBeenCalledWith(newNode.forestId, newNode.treeId, nodeRequest);
  }));

  it('editNode should edit node using a layerNode as parameter', fakeAsync(() => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    const forestId = 'testForest';
    const treeId = 'testtreeId';
    const updateNode: LayerNode = {
      forestId: forestId,
      treeId: treeId,
      nodeName: 'testNodeName',
      id: '1232-sdada',
      metadata: {
        styleReferenceId: 'style-id',
      },
    };
    const expectedServiceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
      data: { forestId: updateNode.forestId, treeId: updateNode.treeId, name: updateNode.nodeName, id: updateNode.id },
      response: <any>{ ok: true, status: 200, statusText: 'OK' },
    };

    const orgClientSpy = jest.spyOn(orgClient, 'updateNode').mockReturnValue(Promise.resolve(expectedServiceResponse));

    const results = [];
    service.editNode(updateNode).subscribe((result) => {
      results.push(result);
    });
    tick();
    const nodeRequest: TC.UpdateNodeRequest = {
      name: updateNode.nodeName,
      metadata: {
        styleReferenceId: 'style-id',
      },
    };
    expect(orgClientSpy).toHaveBeenCalledWith(updateNode.forestId, updateNode.treeId, updateNode.id, nodeRequest);
  }));

  it('createTree should create a new tree using forestId, treeId, treeName and accountPolicyClaim parameters', fakeAsync(() => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    const layersConfig: LayersConfig = TestBed.inject(LayersConfig);

    layersConfig.organizerURI = 'https://org-test.uri.com';
    layersConfig.environmentType = 'test';
    layersConfig.applicationName = 'mep';

    const forestId = 'testForest';
    const treeId = 'testtreeId';
    const treeName = 'testreename';
    const accountPolicyClaim = 'test_account';
    const newTree: LayerTreeResponse = <any>{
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
    const expectedServiceResponse: TC.ServiceResponse<TC.TreeResponse> = <any>{
      data: newTree,
      response: <any>{ ok: true, status: 200, statusText: 'OK' },
    };

    const orgClientSpy = jest.spyOn(orgClient, 'createTree').mockReturnValue(Promise.resolve(expectedServiceResponse));

    const results = [];
    const treeToCreate: LayerTreeToCreate = {
      forestId: forestId,
      id: treeId,
      treeName: treeName,
      accountPolicyClaim: accountPolicyClaim,
    };
    service.createTree(treeToCreate).subscribe((result) => {
      results.push(result);
    });
    tick();

    expect(results[0]).toEqual(expectedServiceResponse);
    expect(orgClientSpy).toHaveBeenCalledTimes(1);

    const expectedTreeRequest: TC.CreateTreeRequest = {
      id: treeId,
      type: 'MEP Estimation Layers',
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
    expect(orgClientSpy).toHaveBeenCalledWith(forestId, expectedTreeRequest, undefined);
  }));

  it('createTree should create a new tree using forestId, treeId, treeName and accountPolicyClaim parameters and calling it with LayerTemplateToCreate instance', fakeAsync(() => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    const layersConfig: LayersConfig = TestBed.inject(LayersConfig);

    layersConfig.organizerURI = 'https://org-test.uri.com';
    layersConfig.environmentType = 'test';
    layersConfig.applicationName = 'mep';

    const forestId = 'testForest';
    const treeId = 'testtreeId';
    const treeName = 'testreename';
    const accountPolicyClaim = 'test_account';
    const newTree: LayerTreeResponse = <any>{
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
    const expectedServiceResponse: TC.ServiceResponse<TC.TreeResponse> = <any>{
      data: newTree,
      response: <any>{ ok: true, status: 200, statusText: 'OK' },
    };

    const orgClientSpy = jest.spyOn(orgClient, 'createTree').mockReturnValue(Promise.resolve(expectedServiceResponse));

    const results = [];
    const treeToCreate: LayerTemplateTreeToCreate = {
      forestId: forestId,
      treeName: treeName,
      accountPolicyClaim: accountPolicyClaim,
      metadata: { description: 'description', industries: ['electrical'] },
    };

    const params = {
      fields: 'metadata',
    };

    service.createTree(treeToCreate).subscribe((result) => {
      results.push(result);
    });

    tick();

    expect(results[0]).toEqual(expectedServiceResponse);
    expect(orgClientSpy).toHaveBeenCalledTimes(1);

    const expectedTreeRequest: TC.CreateTreeRequest = {
      type: 'MEP Estimation Layers',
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
      metadata: { description: 'description', industries: ['electrical'] },
    };
    expect(orgClientSpy).toHaveBeenCalledWith(forestId, expectedTreeRequest, params);
  }));

  it('createTree should create a new tree using forestId, treeId, treeName and accountPolicyClaim parameters without ACL', fakeAsync(() => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
    const layersConfig: LayersConfig = TestBed.inject(LayersConfig);

    layersConfig.organizerURI = 'https://org-test.uri.com';
    layersConfig.environmentType = 'test';
    layersConfig.applicationName = 'livecount-next';

    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    const forestId = 'testForest';
    const treeId = 'testtreeId';
    const treeName = 'testreename';
    const accountPolicyClaim = 'test_account';
    const newTree: LayerTreeResponse = <any>{
      id: treeId,
      name: treeName,
      policy: {
        statements: [
          {
            effect: 'Allow',
            principal: '*',
            action: '*',
            resource: '*',
          },
        ],
      },
    };
    const expectedServiceResponse: TC.ServiceResponse<TC.TreeResponse> = <any>{
      data: newTree,
      response: <any>{ ok: true, status: 200, statusText: 'OK' },
    };

    const orgClientSpy = jest.spyOn(orgClient, 'createTree').mockReturnValue(Promise.resolve(expectedServiceResponse));

    const results = [];
    const treeToCreate: LayerTreeToCreate = {
      forestId: forestId,
      id: treeId,
      treeName: treeName,
      accountPolicyClaim: accountPolicyClaim,
    };
    service.createTree(treeToCreate).subscribe((result) => {
      results.push(result);
    });
    tick();

    expect(results[0]).toEqual(expectedServiceResponse);
    expect(orgClientSpy).toHaveBeenCalledTimes(1);

    const expectedTreeRequest: TC.CreateTreeRequest = {
      id: treeId,
      type: 'MEP Estimation Layers',
      name: treeName,
      policy: {
        statements: [
          {
            effect: 'Allow',
            principal: `*`,
            action: '*',
            resource: '*',
          },
        ],
      },
    };
    expect(orgClientSpy).toHaveBeenCalledWith(forestId, expectedTreeRequest, undefined);
  }));

  it('getTree should return a tree belongs to given forest id and tree id', fakeAsync(() => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    const forestId = 'testForest';
    const treeId = 'testtreeId';

    const expectedServiceResponse: TC.ServiceResponse<LayerTreeResponse> = <any>{
      data: {
        forestId: `testForest`,
      },
      response: {},
    };

    const orgClientSpy = jest.spyOn(orgClient, 'getTree').mockReturnValue(Promise.resolve(expectedServiceResponse));
    const deletedNodes = false;

    const results = [];
    service.getTree(forestId, treeId).subscribe((serviceResponse) => {
      results.push(serviceResponse);
    });
    tick();

    expect(results[0]).toEqual(expectedServiceResponse);
    expect(orgClientSpy).toHaveBeenCalledTimes(1);
    expect(orgClientSpy).toHaveBeenCalledWith(forestId, treeId);
  }));

  it('listTrees should return a list of trees that belongs to given forest id', fakeAsync(() => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    const forestId = 'testForest';

    const expectedServiceResponse: TC.ServiceResponse<TC.ListTreesResponse> = <any>{
      data: {
        forestId: `testForest`,
        name: 'treeName',
      },
      response: {},
      metadata: { metaProp: 'metaPropValue' },
    };

    const params: TC.ListTreesOptions = {
      fields: 'metadata',
      top: 500,
    };
    const orgClientSpy = jest.spyOn(orgClient, 'listTrees').mockReturnValue(Promise.resolve(expectedServiceResponse));

    const results = [];
    service.listTrees(forestId).subscribe((serviceResponse) => {
      results.push(serviceResponse);
    });
    tick();

    expect(results[0]).toEqual(expectedServiceResponse);
    expect(orgClientSpy).toHaveBeenCalledTimes(1);
    expect(orgClientSpy).toHaveBeenCalledWith(forestId, params);
  }));

  it('createTreeWithRetry should rethrow error in case the error does not have the 409 status code', () => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
    const expectedError = <any>{ response: { status: 500 } };
    const createTreeSpy = jest.spyOn(service, 'createTree').mockReturnValue(throwError(expectedError));
    const refreshActivationsSpy = jest.spyOn(service, 'refreshConnectActivations');
    const refreshCacheSpy = jest.spyOn(service, 'refreshClaimsCache');

    const errors = [];
    const layerTreeToCreate: LayerTreeToCreate = {
      forestId: 'testForest',
      id: 'testtreeId',
      treeName: 'testreename',
      accountPolicyClaim: 'test_account',
    };
    service.createTreeWithRetry(layerTreeToCreate).subscribe({
      error: (result) => {
        errors.push(result);
      },
    });

    expect(errors[0]).toEqual(expectedError);
    expect(createTreeSpy).toHaveBeenCalledTimes(1);
    expect(refreshActivationsSpy).not.toHaveBeenCalled();
    expect(refreshCacheSpy).not.toHaveBeenCalled();
  });

  it('createTreeWithRetry should call refreshConnectActivations, refreshClaimsCache and throw retry boolean error set to true when there is already an existing tree with the provided id', fakeAsync(() => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
    const createTreeSpy = jest
      .spyOn(service, 'createTree')
      .mockReturnValue(throwError(<any>{ response: { status: 409 } }));
    const refreshActivationsSpy = jest.spyOn(service, 'refreshConnectActivations').mockReturnValue(of(<any>{}));
    const refreshCacheSpy = jest.spyOn(service, 'refreshClaimsCache').mockReturnValue(of(<any>{}));

    const errors = [];
    const layerTreeToCreate: LayerTreeToCreate = {
      forestId: 'testForest',
      id: 'testtreeId',
      treeName: 'testreename',
      accountPolicyClaim: 'test_account',
    };
    service.createTreeWithRetry(layerTreeToCreate).subscribe({
      error: (result) => {
        errors.push(result);
      },
    });

    expect(errors[0]).toEqual(<any>{ retry: true });
    expect(createTreeSpy).toHaveBeenCalledTimes(1);
    expect(refreshActivationsSpy).toHaveBeenCalledTimes(1);
    expect(refreshCacheSpy).toHaveBeenCalledTimes(1);
  }));

  it('refreshClaimsCache should make a GET request to refresh claims cache', () => {
    const config: LayersConfig = TestBed.inject(LayersConfig);
    config.organizerURI = 'https://organizer.connect.test.com/';

    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
    service.refreshClaimsCache().subscribe();

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const requestCache = httpTestingController.expectOne(`${config.organizerURI}me?refresh=true&all=true&wait=true`);
    expect(requestCache.request.method).toEqual('GET');
  });

  it('refreshConnectActivations should make a GET request to get user activations', () => {
    const config: LayersConfig = TestBed.inject(LayersConfig);
    config.connectEcomURI = 'https://ecom.connect.test.com/';

    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
    service.refreshConnectActivations().subscribe();

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const requestActivations = httpTestingController.expectOne(`${config.connectEcomURI}activations?refresh=true`);
    expect(requestActivations.request.method).toEqual('GET');
  });

  it('deleteNode should delete a node and return it', fakeAsync(() => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

    const forestId = 'testForest';
    const treeId = 'testtreeId';
    const nodeId = 'testNodeId';

    const expectedServiceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
      data: { forestId: forestId, treeId: treeId, id: nodeId },
      response: <any>{ ok: true, status: 200, statusText: 'OK' },
    };

    const orgClientSpy = jest.spyOn(orgClient, 'deleteNode').mockReturnValue(Promise.resolve(expectedServiceResponse));

    const results = [];
    service.deleteNode(forestId, treeId, nodeId).subscribe((result) => {
      results.push(result);
    });
    tick();

    expect(results[0]).toEqual(expectedServiceResponse);
    expect(orgClientSpy).toHaveBeenCalledTimes(1);

    expect(orgClientSpy).toHaveBeenCalledWith(forestId, treeId, nodeId);
  }));

  describe('updateTreeWithRetry()', () => {
    it('should call updateTree() using "forestId_environmentType" as forestName', () => {
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);

      const LAYERS_FOREST = 'testLayerForest_123';
      const resultResponse: TC.ServiceResponse<LayerTreeResponse> = <any>{
        data: {
          forestId: `${LAYERS_FOREST}_${layersConfig.environmentType}`,
        },
        response: {},
      };

      const updateTreeSpy = jest.spyOn(service, 'updateTree').mockReturnValue(from(Promise.resolve(resultResponse)));

      const layerTemplateTreeToUpdate: LayerTemplateTreeToUpdate = {
        forestId: '1',
        treeId: '3',
        treeName: 'MEP Layer',
        accountPolicyClaim: 'accountIdClaim',
        metadata: { description: 'description', industries: ['electrical'] },
      };
      service.updateTreeWithRetry(layerTemplateTreeToUpdate).subscribe((serviceResponse) => {
        expect(serviceResponse).toBeTruthy();
        expect(serviceResponse).toEqual(resultResponse);
      });

      expect(updateTreeSpy).toHaveBeenCalledTimes(1);
      expect(mepToastService.error).not.toHaveBeenCalled();
    });

    it('should rethrow error in case the error does not have the 409 status code', () => {
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const expectedError = <any>{ response: { status: 500 } };
      const updateTreeSpy = jest.spyOn(service, 'updateTree').mockReturnValue(throwError(expectedError));
      const refreshActivationsSpy = jest.spyOn(service, 'refreshConnectActivations');
      const refreshCacheSpy = jest.spyOn(service, 'refreshClaimsCache');

      const errors = [];
      const layerTemplateTreeToUpdate: LayerTemplateTreeToUpdate = {
        forestId: '1',
        treeId: '3',
        treeName: 'MEP Layer',
        accountPolicyClaim: 'accountIdClaim',
        metadata: { description: 'description', industries: ['electrical'] },
      };
      service.updateTreeWithRetry(layerTemplateTreeToUpdate).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      expect(errors[0]).toEqual(expectedError);
      expect(updateTreeSpy).toHaveBeenCalledTimes(1);
      expect(refreshActivationsSpy).not.toHaveBeenCalled();
      expect(refreshCacheSpy).not.toHaveBeenCalled();
    });

    it('should call refreshConnectActivations, refreshClaimsCache and throw retry boolean error set to true when there is already an existing tree with the provided id', fakeAsync(() => {
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const updateTreeSpy = jest
        .spyOn(service, 'updateTree')
        .mockReturnValue(throwError(<any>{ response: { status: 409 } }));
      const refreshActivationsSpy = jest.spyOn(service, 'refreshConnectActivations').mockReturnValue(of(<any>{}));
      const refreshCacheSpy = jest.spyOn(service, 'refreshClaimsCache').mockReturnValue(of(<any>{}));

      const errors = [];
      const layerTemplateTreeToUpdate: LayerTemplateTreeToUpdate = {
        forestId: '1',
        treeId: '3',
        treeName: 'MEP Layer',
        accountPolicyClaim: 'accountIdClaim',
        metadata: { description: 'description', industries: ['electrical'] },
      };
      service.updateTreeWithRetry(layerTemplateTreeToUpdate).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      expect(errors[0]).toEqual(<any>{ retry: true });
      expect(updateTreeSpy).toHaveBeenCalledTimes(1);
      expect(refreshActivationsSpy).toHaveBeenCalledTimes(1);
      expect(refreshCacheSpy).toHaveBeenCalledTimes(1);
    }));
  });

  describe('updateTree()', () => {
    it('should update a layer template tree', fakeAsync(() => {
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

      const forestId = 'testForest';
      const treeId = 'testtreeId';

      const expectedServiceResponse: TC.ServiceResponse<LayerTreeResponse> = <any>{
        data: {
          forestId: `testForest`,
        },
        response: {},
      };

      const orgClientUpdateTreeSpy = jest
        .spyOn(orgClient, 'updateTree')
        .mockReturnValue(Promise.resolve(expectedServiceResponse));

      const results = [];
      const layerTemplateTreeToUpdate: LayerTemplateTreeToUpdate = {
        forestId: forestId,
        treeId: treeId,
        treeName: 'MEP Layer',
        accountPolicyClaim: 'accountIdClaim',
        metadata: { description: 'description', industries: ['electrical'] },
      };
      service.updateTree(layerTemplateTreeToUpdate).subscribe((result) => {
        results.push(result);
      });

      tick();

      expect(results[0]).toEqual(expectedServiceResponse);
      expect(orgClientUpdateTreeSpy).toHaveBeenCalledTimes(1);

      const expectedTreeRequest: TC.UpdateTreeRequest = {
        name: layerTemplateTreeToUpdate.treeName,
        policy: {
          statements: [
            {
              effect: 'Allow',
              principal: `account:${layerTemplateTreeToUpdate.accountPolicyClaim}`,
              action: '*',
              resource: '*',
            },
          ],
        },
        metadata: { description: 'description', industries: ['electrical'] },
      };
      expect(orgClientUpdateTreeSpy).toHaveBeenCalledWith(forestId, treeId, expectedTreeRequest, {
        fields: 'metadata',
      });
    }));

    it('should update a layer template tree from Livecount Next', fakeAsync(() => {
      layersConfig = { ...layersConfig, applicationName: 'livecount-next' };

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

      const forestId = 'testForest';
      const treeId = 'testtreeId';

      const expectedServiceResponse: TC.ServiceResponse<LayerTreeResponse> = <any>{
        data: {
          forestId: `testForest`,
        },
        response: {},
      };

      const orgClientUpdateTreeSpy = jest
        .spyOn(orgClient, 'updateTree')
        .mockReturnValue(Promise.resolve(expectedServiceResponse));

      const results = [];
      const layerTemplateTreeToUpdate: LayerTemplateTreeToUpdate = {
        forestId: forestId,
        treeId: treeId,
        treeName: 'MEP Layer',
        accountPolicyClaim: 'accountIdClaim',
        metadata: { description: 'description', industries: ['electrical'] },
      };
      service.updateTree(layerTemplateTreeToUpdate).subscribe((result) => {
        results.push(result);
      });

      tick();

      expect(results[0]).toEqual(expectedServiceResponse);
      expect(orgClientUpdateTreeSpy).toHaveBeenCalledTimes(1);

      const expectedTreeRequest: TC.UpdateTreeRequest = {
        name: layerTemplateTreeToUpdate.treeName,
        policy: {
          statements: [
            {
              effect: 'Allow',
              principal: `*`,
              action: '*',
              resource: '*',
            },
          ],
        },
        metadata: { description: 'description', industries: ['electrical'] },
      };
      expect(orgClientUpdateTreeSpy).toHaveBeenCalledWith(forestId, treeId, expectedTreeRequest, {
        fields: 'metadata',
      });
    }));
  });

  test.each([null, undefined])('should throw error when token is not valid', (tokenValue) => {
    const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);

    const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);
    orgClient.config.credentials = { token: tokenValue };

    const fakeError = 'requestAuthenticateWithLayersFailed';

    const layerTemplateTreeToUpdate: LayerTemplateTreeToUpdate = {
      forestId: '',
      treeId: '3',
      treeName: 'MEP Layers',
      accountPolicyClaim: 'accountIdClaim',
      metadata: { description: 'description', industries: ['electrical'] },
    };

    expect(() => service.updateTree(layerTemplateTreeToUpdate)).toThrow(fakeError);
    expect(mepToastService.error).toHaveBeenCalledTimes(1);
  });

  describe('restoreTree', () => {
    it('should send PATCH request with deleted false and return restored tree', () => {
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const config: LayersConfig = TestBed.inject(LayersConfig);

      config.organizerURI = 'https://organizer.connect.test.com/';

      const forestId = 'forest-id';
      const treeId = 'tree-id';
      const expectedTree: LayerTreeResponse = <any>{
        id: treeId,
        forestId,
        name: 'restored-tree',
      };

      let result: LayerTreeResponse;
      service.restoreTree(forestId, treeId).subscribe((response) => {
        result = response;
      });

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const request = httpTestingController.expectOne(`${config.organizerURI}forests/${forestId}/trees/${treeId}`);

      expect(request.request.method).toEqual('PATCH');
      expect(request.request.body).toEqual({ deleted: false });

      request.flush(expectedTree);

      expect(result).toEqual(expectedTree);
    });

    it('should propagate API errors', () => {
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const config: LayersConfig = TestBed.inject(LayersConfig);

      config.organizerURI = 'https://organizer.connect.test.com/';

      const forestId = 'forest-id';
      const treeId = 'tree-id';
      const expectedStatus = 500;
      const expectedStatusText = 'Server Error';

      let actualStatus: number;
      service.restoreTree(forestId, treeId).subscribe({
        next: () => fail('Expected restoreTree to fail'),
        error: (error) => {
          actualStatus = error.status;
        },
      });

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const request = httpTestingController.expectOne(`${config.organizerURI}forests/${forestId}/trees/${treeId}`);

      expect(request.request.method).toEqual('PATCH');
      expect(request.request.body).toEqual({ deleted: false });

      request.flush({ message: 'failed to restore tree' }, { status: expectedStatus, statusText: expectedStatusText });

      expect(actualStatus).toEqual(expectedStatus);
    });
  });

  describe('deleteTree', () => {
    it('should delete a tree and return it', (done) => {
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const orgClient: OrganizerClient = TestBed.inject(OrganizerClient);

      const forestId = 'forest-id';
      const treeId = 'tree-id';

      const expectedServiceResponse: TC.ServiceResponse<TC.TreeResponse> = <any>{
        data: { forestId: forestId, id: treeId },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };

      const orgClientSpy = jest
        .spyOn(orgClient, 'deleteTree')
        .mockReturnValue(Promise.resolve(expectedServiceResponse));

      service
        .deleteTree(forestId, treeId)
        .pipe(take(1))
        .subscribe((result) => {
          expect(result).toEqual(expectedServiceResponse);
          expect(orgClientSpy).toHaveBeenCalledTimes(1);
          expect(orgClientSpy).toHaveBeenCalledWith(forestId, treeId);

          done();
        });
    });
  });
});
