import { HttpErrorResponse } from '@angular/common/http';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import {
  LayerMetadata,
  LayerNode,
  LayerTemplate,
  LayerTemplateToCreate,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import * as TC from 'trimble-connect-sdk';
import { LayersStateService } from '../application-services/layers-state.service';
import { LayersConfig } from '../config/layersConfig';
import { LayersOrganizerService } from '../services/layers-organizer.service';
import * as LayersActions from './layers.actions';
import { LayersEffects } from './layers.effects';
import { LayersFacade } from './layers.facade';

describe('LayersEffects', () => {
  let actions: Observable<any>;
  let effects: LayersEffects;
  let logsFacade: LogsFacade;
  let layersFacade: LayersFacade;

  const LAYERS_MOCK: LayerNode[] = [
    {
      id: 'layer-1',
      forestId: 'forest-id',
      nodeName: 'node-name',
      treeId: 'tree-id',
      metadata: <LayerMetadata>{ styleReferenceId: 'style-1' },
    },
    {
      id: 'layer-2',
      forestId: 'forest-id',
      nodeName: 'node-name',
      treeId: 'tree-id',
      metadata: <LayerMetadata>{ styleReferenceId: 'style-2' },
    },
  ];

  beforeEach(() => {
    const stateService: LayersStateService = <any>{
      accessToken$: of('token'),
      customerId$: of('customerId'),
      estimateId$: of('estimateId'),
    };

    const layersConfig: LayersConfig = <any>{
      organizerURI: 'https://org-test.uri.com/v1/',
      environmentType: 'test',
    };

    const organizerServiceStub: LayersOrganizerService = <any>{
      createTree() {},
      listNodes() {},
      listTrees() {},
      getTree() {},
      deleteTree() {},
      createNode() {},
      createTreeWithRetry() {},
      deleteNode() {},
      editNode() {},
      bulkUpdateNodes(layers, forestId, treeId) {},
    };

    logsFacade = MockService(LogsFacade, {
      saveLog() {},
    });
    spyOnAllFunctions(logsFacade);

    layersFacade = MockService(LayersFacade, {
      layers$: of(LAYERS_MOCK),
      activeForestId$: of('active-forest-id'),
      activeTreeId$: of('active-tree-id'),
      selectedLayerId$: of('active-layer-id'),
      layerTemplatesForestId$: of('layer-templates-forest-id'),
    });

    const toastServiceStub = MockService(MepToastService);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        LayersEffects,
        { provide: LayersStateService, useFactory: () => stateService },
        { provide: LayersConfig, useFactory: () => layersConfig },
        { provide: LayersOrganizerService, useFactory: () => organizerServiceStub },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: LayersFacade, useFactory: () => layersFacade },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        provideMockActions(() => actions),
        provideMockStore(),
      ],
    });

    effects = TestBed.inject(LayersEffects);
  });

  it('should be created', () => {
    effects = TestBed.inject(LayersEffects);
    expect(effects).toBeTruthy();
  });

  describe('initializeLayersForest$', () => {
    it('should work', fakeAsync(() => {
      actions = hot('-a-|', { a: LayersActions.initializeLayersForest() });
      const forestId = 'MepLayersCustomerForest_customerId_test';
      const expected = hot('-a-|', { a: LayersActions.initializeLayersForestSuccess({ forestId: forestId }) });
      expect(effects.initializeLayersForest$).toBeObservable(expected);
    }));
  });

  describe('initializeEstimateTree$', () => {
    it('should work', fakeAsync(() => {
      actions = hot('-a-|', { a: LayersActions.initializeEstimateTree() });
      const treeId = 'LayersTree_estimateId';
      const expected = hot('-a-|', { a: LayersActions.initializeEstimateTreeSuccess({ treeId: treeId }) });
      expect(effects.initializeEstimateTree$).toBeObservable(expected);
    }));
  });

  describe('initializeEstimateTreeSuccess$', () => {
    it('should work', fakeAsync(() => {
      actions = hot('-a-|', { a: LayersActions.initializeEstimateTreeSuccess({ treeId: 'treeId' }) });
      const expected = hot('-a-|', {
        a: LayersActions.checkAndCreateLayersTree({ forestId: 'active-forest-id', treeId: 'treeId' }),
      });
      expect(effects.initializeEstimateTreeSuccess$).toBeObservable(expected);
    }));
  });

  describe('checkAndCreateLayersTree$', () => {
    it('should dispatch checkAndCreateLayersTreeSuccess', fakeAsync(() => {
      const treeResponse: TC.TreeResponse = <any>{
        id: 'tree-id',
        forestId: 'forestId',
      };
      const serviceResponse: TC.ServiceResponse<TC.TreeResponse> = <any>{
        data: treeResponse,
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };

      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'getTree').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.checkAndCreateLayersTree({ forestId: 'forestId', treeId: 'treeId' }) });

      const expected = hot('-a-|', { a: LayersActions.checkAndCreateLayersTreeSuccess({ treeDetail: treeResponse }) });
      expect(effects.checkAndCreateLayersTree$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch checkAndCreateLayersTreeFailure a HTTP Error', fakeAsync(() => {
      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'getTree').and.returnValue(
        throwError(new HttpErrorResponse({ error: <any>{} }))
      );
      actions = hot('-a-|', { a: LayersActions.checkAndCreateLayersTree({ forestId: 'forestId', treeId: 'treeId' }) });
      effects.checkAndCreateLayersTree$.subscribe((result) =>
        expect(result.type).toEqual(LayersActions.checkAndCreateLayersTreeFailure.type)
      );
    }));

    it('should dispatch createLayerTree when HTTP status is 404', fakeAsync(() => {
      const serviceResponse: TC.ServiceResponse<TC.TreeResponse> = <any>{
        data: null,
        response: <any>{ status: 404, statusText: 'NOT Found' },
      };

      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'getTree').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.checkAndCreateLayersTree({ forestId: 'forestId', treeId: 'treeId' }) });

      const expected = hot('-a-|', {
        a: LayersActions.createLayerTree({
          forestId: 'forestId',
          treeId: 'treeId',
          customerId: 'customerId',
        }),
      });

      expect(effects.checkAndCreateLayersTree$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch createLayerTree when NOT Found response', fakeAsync(() => {
      const serviceResponse: TC.ServiceResponse<TC.TreeResponse> = <any>{
        data: null,
        response: <any>{ ok: false, status: 404, statusText: 'Not found' },
      };

      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'getTree').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.checkAndCreateLayersTree({ forestId: 'forestId', treeId: 'treeId' }) });

      const expected = hot('-a-|', {
        a: LayersActions.createLayerTree({
          forestId: 'forestId',
          treeId: 'treeId',
          customerId: 'customerId',
        }),
      });
      expect(effects.checkAndCreateLayersTree$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));
  });

  describe('createLayerTree$', () => {
    it('should dispatch createLayerTreeSuccess', fakeAsync(() => {
      const treeResponse: TC.TreeResponse = <any>{
        id: 'tree-id',
        forestId: 'forestId',
      };
      const serviceResponse: TC.ServiceResponse<TC.TreeResponse> = <any>{
        data: treeResponse,
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };

      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'createTreeWithRetry').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', {
        a: LayersActions.createLayerTree({ forestId: 'forestId', treeId: 'treeId', customerId: 'customerId' }),
      });

      const expected = hot('-a-|', { a: LayersActions.createLayerTreeSuccess({ treeDetail: treeResponse }) });
      expect(effects.createLayerTree$).toBeObservable(expected);
    }));

    it('should dispatch createLayerTreeSuccess when empty response', fakeAsync(() => {
      const serviceResponse: TC.ServiceResponse<TC.TreeResponse> = <any>{
        data: {},
        response: <any>{ ok: false, status: 200, statusText: 'OK' },
      };

      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'createTreeWithRetry').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', {
        a: LayersActions.createLayerTree({ forestId: 'forestId', treeId: 'treeId', customerId: 'customerId' }),
      });

      effects.createLayerTree$.subscribe((result) => expect(result.type).toEqual('[Layers] Create Layer Tree Failure'));
    }));

    it('should dispatch createLayerTreeFailure when HTTP Error', fakeAsync(() => {
      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'createTreeWithRetry').and.returnValue(
        throwError(new HttpErrorResponse({ error: <any>{} }))
      );

      actions = hot('-a-|', {
        a: LayersActions.createLayerTree({ forestId: 'forestId', treeId: 'treeId', customerId: 'customerId' }),
      });

      effects.createLayerTree$.subscribe((result) => expect(result.type).toEqual('[Layers] Create Layer Tree Failure'));
    }));
  });

  describe('checkAndCreateLayersTreeSuccess$', () => {
    it('should dispatch loadLayerNodes', fakeAsync(() => {
      actions = hot('-a-|', { a: LayersActions.checkAndCreateLayersTreeSuccess({ treeDetail: <any>{} }) });
      const expected = hot('-a-|', { a: LayersActions.loadLayerNodes() });
      expect(effects.checkAndCreateLayersTreeSuccess$).toBeObservable(expected);
    }));
  });

  describe('createNode$', () => {
    it('should dispatch addLayerNodeSuccess', fakeAsync(() => {
      const layerNode: LayerNode = <LayerNode>{
        forestId: 'forestId',
        treeId: 'treeId',
        id: null,
        nodeName: 'nodeName',
        deleted: false,
        metadata: <LayerMetadata>{
          styleReferenceId: 'style-id-1',
        },
      };
      const nodeId = '1235-5467';
      const serviceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
        data: {
          forestId: layerNode.forestId,
          treeId: layerNode.treeId,
          name: layerNode.nodeName,
          id: nodeId,
          deleted: false,
          metadata: <LayerMetadata>{
            styleReferenceId: 'style-id-1',
          },
        },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'createNode').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.addLayerNode({ layerName: 'nodeName', styleId: 'style-id-1' }) });

      const expectedNode: LayerNode = <LayerNode>{
        ...layerNode,
        id: nodeId,
      };

      const expected = hot('-a-|', { a: LayersActions.addLayerNodeSuccess({ node: expectedNode }) });

      expect(effects.createNode$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch addLayerNodeSuccess with deleted as false', fakeAsync(() => {
      const layerNode: LayerNode = <LayerNode>{
        forestId: 'forestId',
        treeId: 'treeId',
        id: null,
        nodeName: 'nodeName',
        deleted: false,
        metadata: <LayerMetadata>{
          styleReferenceId: 'style-id-1',
        },
      };
      const nodeId = '1235-5467';
      const serviceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
        data: {
          forestId: layerNode.forestId,
          treeId: layerNode.treeId,
          name: layerNode.nodeName,
          id: nodeId,
          deleted: undefined,
          metadata: <LayerMetadata>{
            styleReferenceId: 'style-id-1',
          },
        },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'createNode').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.addLayerNode({ layerName: 'nodeName', styleId: 'style-id-1' }) });

      const expectedNode: LayerNode = <LayerNode>{
        ...layerNode,
        id: nodeId,
      };

      const expected = hot('-a-|', { a: LayersActions.addLayerNodeSuccess({ node: expectedNode }) });

      expect(effects.createNode$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch addLayerNodeFailure when empty response', fakeAsync(() => {
      const serviceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
        data: {},
        response: <any>{ ok: false, status: 200, statusText: 'error' },
      };
      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'createNode').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.addLayerNode({ layerName: 'nodeName', styleId: 'style-id-1' }) });
      const expected = hot('-a-|', { a: LayersActions.addLayerNodeFailure({ error: 'error' }) });
      effects.createNode$.subscribe((result) => expect(result.type).toEqual('[Layers] Add Layer Node Failure'));
    }));

    it('should dispatch addLayerNodeFailure when HTTP Error', fakeAsync(() => {
      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'createNode').and.returnValue(
        throwError(new HttpErrorResponse({ error: 'Error' }))
      );
      actions = hot('-a-|', { a: LayersActions.addLayerNode({ layerName: 'nodeName', styleId: 'style-id-1' }) });
      effects.createNode$.subscribe((result) => expect(result.type).toEqual('[Layers] Add Layer Node Failure'));
    }));

    it('should dispatch addLayerNodeFailure when addLayerNode failed', fakeAsync(() => {
      const serviceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
        data: {},
        response: <any>{ ok: false, status: 500, statusText: 'error' },
      };
      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'createNode').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.addLayerNode({ layerName: 'nodeName', styleId: 'style-id-1' }) });

      const expected = hot('-a-|', { a: LayersActions.addLayerNodeFailure({ error: 'error' }) });

      expect(effects.createNode$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));
  });

  describe('editLayerNode$', () => {
    it('should dispatch editLayerNodeSuccess', fakeAsync(() => {
      const layersFacadeStub: LayersFacade = TestBed.inject(LayersFacade);
      layersFacadeStub.activeForestId$ = of('active-forest-id');
      layersFacadeStub.activeTreeId$ = of('active-tree-id');

      const layerNode: LayerNode = <LayerNode>{
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'nodeId',
      };

      const serviceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
        data: {
          forestId: layerNode.forestId,
          treeId: layerNode.treeId,
          id: layerNode.id,
          name: 'created-layer-name',
        },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      const layersOrganizerService: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const layersOrganizerServiceSpy = spyOn(layersOrganizerService, 'editNode').and.returnValue(of(serviceResponse));
      const layerId = 'layer-id',
        layerName = 'layer-name',
        styleId = 'style-id-1';

      actions = hot('-a-|', { a: LayersActions.editLayerNode({ layerId, layerName, styleId }) });
      const effects = TestBed.inject(LayersEffects);

      expect(effects.editLayerNode$).toBeObservable(
        cold('-b-|', {
          b: LayersActions.editLayerNodeSuccess({
            node: {
              forestId: serviceResponse.data.forestId,
              treeId: serviceResponse.data.treeId,
              id: serviceResponse.data.id,
              nodeName: serviceResponse.data.name,
              metadata: {
                styleReferenceId: styleId,
              },
            },
          }),
        })
      );

      expect(layersOrganizerServiceSpy).toHaveBeenCalledWith({
        forestId: 'active-forest-id',
        treeId: 'active-tree-id',
        id: layerId,
        nodeName: layerName,
        metadata: {
          styleReferenceId: styleId,
        },
      });
    }));

    it('should dispatch editLayerNodeFailure', fakeAsync(() => {
      const layersFacadeStub: LayersFacade = TestBed.inject(LayersFacade);
      layersFacadeStub.activeForestId$ = of('active-forest-id');
      layersFacadeStub.activeTreeId$ = of('active-tree-id');
      layersFacadeStub.selectedLayerId$ = of('active-layer-id');

      const layerNode: LayerNode = <LayerNode>{
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'nodeId',
      };

      const serviceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
        response: <any>{ ok: false, status: 500, statusText: 'failure' },
      };
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'editNode').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', {
        a: LayersActions.editLayerNode({ layerId: 'layer-id', layerName: 'nodeName', styleId: 'style-id-1' }),
      });

      effects.editLayerNode$.subscribe((result) => expect(result.type).toEqual('[Layers] Edit Layer Node Failure'));
    }));

    it('should dispatch editLayerNodeFailure on API error', fakeAsync(() => {
      const layersFacadeStub: LayersFacade = TestBed.inject(LayersFacade);
      layersFacadeStub.activeForestId$ = of('active-forest-id');
      layersFacadeStub.activeTreeId$ = of('active-tree-id');
      layersFacadeStub.selectedLayerId$ = of('active-layer-id');

      const serviceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
        response: <any>{ ok: false, status: 500, statusText: 'failure' },
      };
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'editNode').and.returnValue(throwError('failed'));

      actions = hot('-a-|', {
        a: LayersActions.editLayerNode({ layerId: 'layer-id', layerName: 'nodeName', styleId: 'style-id-1' }),
      });

      effects.editLayerNode$.subscribe((result) => expect(result.type).toEqual('[Layers] Edit Layer Node Failure'));
    }));
  });

  describe('loadLayerNodes$', () => {
    it('should dispatch loadLayerNodesSuccess', fakeAsync(() => {
      const layerNode: LayerNode = <LayerNode>{
        forestId: 'forestId',
        treeId: 'treeId',
        id: '1235-5467',
        nodeName: 'nodeName',
        deleted: false,
        metadata: <LayerMetadata>{
          styleReferenceId: 'style-id-1',
        },
      };

      const serviceResponse: TC.ServiceResponse<TC.ListNodesResponse> = <any>{
        data: {
          items: [
            {
              ...layerNode,
              name: 'nodeName',
            },
          ],
        },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'listNodes').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.loadLayerNodes() });

      const expected = hot('-a-|', {
        a: LayersActions.loadLayerNodesSuccess({
          layerNodes: [
            {
              ...layerNode,
            },
          ],
        }),
      });

      expect(effects.loadLayerNodes$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch loadLayerNodesFailure', fakeAsync(() => {
      const toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'error');
      const actionsSubject = new ReplaySubject<any>(1);
      actions = actionsSubject.asObservable();

      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      spyOn(service, 'listNodes').and.callFake(() => {
        return throwError('failed load layers');
      });

      const layersEffects = TestBed.inject(LayersEffects);
      let emittedAction;
      layersEffects.loadLayerNodes$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(LayersActions.loadLayerNodes());

      tick(5000);
      expect(toastService.error).toHaveBeenCalledWith('en.layersDataAccess.loadLayersFailed');
      expect(emittedAction).toEqual(LayersActions.loadLayerNodesFailure({ error: 'failed load layers' }));
    }));

    it('should dispatch addLayerNodeFailure when data is empty', fakeAsync(() => {
      const serviceResponse: TC.ServiceResponse<TC.ListNodesResponse> = <any>{
        data: {},
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'listNodes').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.checkAndCreateLayersTreeSuccess({ treeDetail: <any>{} }) });

      effects.loadLayerNodes$.subscribe((result) => expect(result.type).toEqual('[Layers] Load Layer Nodes Failure'));
    }));

    it('should dispatch addLayerNodeFailure when addLayerNode failed', fakeAsync(() => {
      const serviceResponse: TC.ServiceResponse<TC.ListNodesResponse> = <any>{
        data: {},
        response: <any>{ ok: false, status: 500, statusText: 'error' },
      };
      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'listNodes').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.loadLayerNodes() });

      const expected = hot('-a-|', { a: LayersActions.loadLayerNodesFailure({ error: 'error' }) });

      expect(effects.loadLayerNodes$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch addLayerNodeFailure when addLayerNode API Error', fakeAsync(() => {
      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      spyOn(service, 'listNodes').and.returnValue(throwError('API Error'));

      actions = hot('-a-|', { a: LayersActions.loadLayerNodes() });

      effects.loadLayerNodes$.subscribe((result) => expect(result.type).toEqual('[Layers] Load Layer Nodes Failure'));
    }));
  });

  describe('deleteLayer$', () => {
    it('should dispatch deleteLayerSuccess', fakeAsync(() => {
      var layersFacadeStub: LayersFacade = TestBed.inject(LayersFacade);
      layersFacadeStub.activeForestId$ = of('active-forest-id');
      layersFacadeStub.activeTreeId$ = of('active-tree-id');
      layersFacadeStub.selectedLayerId$ = of('active-layer-id');

      const layerNode: LayerNode = <LayerNode>{
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'nodeId',
      };

      const serviceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
        data: {
          forestId: layerNode.forestId,
          treeId: layerNode.treeId,
          id: layerNode.id,
        },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'deleteNode').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.deleteLayer() });

      effects.deleteLayer$.subscribe((result) => expect(result.type).toEqual('[Layers] Delete Layer Success'));
    }));

    it('should dispatch deleteLayerFailure', fakeAsync(() => {
      var layersFacadeStub: LayersFacade = TestBed.inject(LayersFacade);
      layersFacadeStub.activeForestId$ = of('active-forest-id');
      layersFacadeStub.activeTreeId$ = of('active-tree-id');
      layersFacadeStub.selectedLayerId$ = of('active-layer-id');

      const layerNode: LayerNode = <LayerNode>{
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'nodeId',
      };

      const serviceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
        response: <any>{ ok: false, status: 500, statusText: 'failure' },
      };
      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'deleteNode').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.deleteLayer() });

      effects.deleteLayer$.subscribe((result) => expect(result.type).toEqual('[Layers] Delete Layer Failure'));
    }));

    it('should dispatch deleteLayerFailure on API error', fakeAsync(() => {
      var layersFacadeStub: LayersFacade = TestBed.inject(LayersFacade);
      layersFacadeStub.activeForestId$ = of('active-forest-id');
      layersFacadeStub.activeTreeId$ = of('active-tree-id');
      layersFacadeStub.selectedLayerId$ = of('active-layer-id');

      const serviceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
        response: <any>{ ok: false, status: 500, statusText: 'failure' },
      };
      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'deleteNode').and.returnValue(throwError('failed'));

      actions = hot('-a-|', { a: LayersActions.deleteLayer() });

      effects.deleteLayer$.subscribe((result) => expect(result.type).toEqual('[Layers] Delete Layer Failure'));
    }));
  });

  describe('editStyleForLayer$', () => {
    it('should dispatch setLayerStyleSuccess on edit node success', fakeAsync(() => {
      const layersFacadeStub: LayersFacade = TestBed.inject(LayersFacade);
      layersFacadeStub.activeForestId$ = of('active-forest-id');
      layersFacadeStub.activeTreeId$ = of('active-tree-id');

      const layerNode: LayerNode = <LayerNode>{
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'nodeId',
      };

      const serviceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
        data: {
          forestId: layerNode.forestId,
          treeId: layerNode.treeId,
          id: layerNode.id,
        },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      spyOn(service, 'editNode').and.returnValue(of(serviceResponse));

      actions = hot('a', {
        a: LayersActions.setLayerStyle({ layerName: 'nodeName', layerId: 'active-layer-id', styleId: 'style-id-1' }),
      });

      expect(effects.editStyleForLayer$).toBeObservable(
        hot('a', { a: LayersActions.setLayerStyleSuccess({ layerId: 'nodeId', styleId: 'style-id-1' }) })
      );
    }));

    it('should dispatch setLayerStyleFailure on edit node failure', fakeAsync(() => {
      const layersFacadeStub: LayersFacade = TestBed.inject(LayersFacade);
      layersFacadeStub.activeForestId$ = of('active-forest-id');
      layersFacadeStub.activeTreeId$ = of('active-tree-id');

      const serviceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
        response: <any>{ ok: false, status: 500, statusText: 'failure' },
      };
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      spyOn(service, 'editNode').and.returnValue(of(serviceResponse));

      actions = hot('a', {
        a: LayersActions.setLayerStyle({ layerName: 'nodeName', layerId: 'active-layer-id', styleId: 'style-id-1' }),
      });

      expect(effects.editStyleForLayer$).toBeObservable(
        hot('a', { a: LayersActions.setLayerStyleFailure({ error: 'failure' }) })
      );
    }));

    it('should dispatch setLayerStyleFailure on API error', fakeAsync(() => {
      const layersFacadeStub: LayersFacade = TestBed.inject(LayersFacade);
      layersFacadeStub.activeForestId$ = of('active-forest-id');
      layersFacadeStub.activeTreeId$ = of('active-tree-id');

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      spyOn(service, 'editNode').and.returnValue(throwError('failed'));

      actions = hot('a', {
        a: LayersActions.setLayerStyle({ layerName: 'nodeName', layerId: 'active-layer-id', styleId: 'style-id-1' }),
      });

      expect(effects.editStyleForLayer$).toBeObservable(
        hot('a', { a: LayersActions.setLayerStyleFailure({ error: 'failed' }) })
      );
    }));
  });

  describe('bulkUpdateLayerNodesStyles$', () => {
    it('should dispatch bulkUpdateLayerNodesStylesSuccess', fakeAsync(() => {
      const stylesMap = {
        'style-1': 'new-style-1',
        'style-2': 'new-style-2',
      };
      const layerNodes: LayerNode[] = [
        {
          id: 'layer-1',
          forestId: 'forest-id',
          nodeName: 'node-name',
          treeId: 'tree-id',
          metadata: <LayerMetadata>{ styleReferenceId: 'style-1' },
        },
        {
          id: 'layer-2',
          forestId: 'forest-id',
          nodeName: 'node-name',
          treeId: 'tree-id',
          metadata: <LayerMetadata>{ styleReferenceId: 'style-2' },
        },
        {
          id: 'layer-3',
          forestId: 'forest-id',
          nodeName: 'node-name',
          treeId: 'tree-id',
          metadata: <LayerMetadata>{ styleReferenceId: null },
        },
        {
          id: 'default',
          forestId: 'forest-id',
          nodeName: 'node-name',
          treeId: 'tree-id',
          metadata: <LayerMetadata>{ styleReferenceId: null },
        },
      ];
      layersFacade.layers$ = of(layerNodes);

      const expectedLayerNodesToBeUpdated: LayerNode[] = [
        {
          id: 'layer-1',
          forestId: 'forest-id',
          nodeName: 'node-name',
          treeId: 'tree-id',
          metadata: <LayerMetadata>{ styleReferenceId: 'new-style-1' },
        },
        {
          id: 'layer-2',
          forestId: 'forest-id',
          nodeName: 'node-name',
          treeId: 'tree-id',
          metadata: <LayerMetadata>{ styleReferenceId: 'new-style-2' },
        },
      ];

      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      spyOn(service, 'bulkUpdateNodes').and.callFake((updatedLayerNodes, forestId, treeId) => {
        return of(<any>{
          data: {
            items: updatedLayerNodes,
          },
          response: <any>{ ok: true, status: 200, statusText: 'OK' },
        });
      });

      actions = hot('a', { a: LayersActions.bulkUpdateLayerNodesStyles({ stylesMap }) });

      const layerEffects = TestBed.inject(LayersEffects);
      expect(layerEffects.bulkUpdateLayerNodesStyles$).toBeObservable(
        hot('a', {
          a: LayersActions.bulkUpdateLayerNodesStylesSuccess({ layerNodes: expectedLayerNodesToBeUpdated }),
        })
      );
    }));

    it('should dispatch bulkUpdateLayerNodesStylesFailure on update node failure', fakeAsync(() => {
      const serviceResponse: TC.ServiceResponse<TC.OrgChangesetResponseInline> = <any>{
        response: <any>{ ok: false, status: 500, statusText: 'failure' },
      };
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      spyOn(service, 'bulkUpdateNodes').and.returnValue(of(serviceResponse));

      actions = hot('a', {
        a: LayersActions.bulkUpdateLayerNodesStyles({ stylesMap: {} }),
      });

      expect(effects.bulkUpdateLayerNodesStyles$).toBeObservable(
        hot('a', { a: LayersActions.bulkUpdateLayerNodesStylesFailure({ error: 'failure' }) })
      );
    }));

    it('should dispatch bulkUpdateLayerNodesStylesFailure on API error', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions = actionsSubject.asObservable();

      const error = new Error('failure');
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      spyOn(service, 'bulkUpdateNodes').and.callFake(() => {
        return throwError(error);
      });

      const layerEffects = TestBed.inject(LayersEffects);
      let emittedAction;
      layerEffects.bulkUpdateLayerNodesStyles$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(LayersActions.bulkUpdateLayerNodesStyles({ stylesMap: {} }));
      tick(2000);

      expect(emittedAction).toEqual(LayersActions.bulkUpdateLayerNodesStylesFailure({ error }));
    }));
  });

  describe('bulkUpdateLayerNodesStylesSuccess$', () => {
    it('should dispatch an action to load layer nodes', () => {
      actions = hot('-a-|', { a: LayersActions.bulkUpdateLayerNodesStylesSuccess({ layerNodes: [] }) });
      const expected = hot('-a-|', {
        a: LayersActions.loadLayerNodes(),
      });
      expect(effects.bulkUpdateLayerNodesStylesSuccess$).toBeObservable(expected);
    });
  });

  describe('initializeLayerTemplatesForest$', () => {
    it('should dispatch initializeLayerTemplatesForestSuccess', fakeAsync(() => {
      actions = hot('-a-|', { a: LayersActions.initializeLayerTemplatesForest() });
      const forestId = 'MepLayerTemplatesCustomerForest_customerId_test';
      const expected = hot('-a-|', { a: LayersActions.initializeLayerTemplatesForestSuccess({ forestId: forestId }) });
      expect(effects.initializeLayerTemplatesForest$).toBeObservable(expected);
    }));
  });

  describe('initializeLayerTemplatesForestSuccess$', () => {
    it('should dispatch loadLayerTemplates', fakeAsync(() => {
      const forestId = 'MepLayerTemplatesCustomerForest_customerId_test';
      actions = hot('-a-|', { a: LayersActions.initializeLayerTemplatesForestSuccess({ forestId }) });
      const expected = hot('-a-|', { a: LayersActions.loadLayerTemplates({ forestId }) });
      expect(effects.initializeLayerTemplatesForestSuccess$).toBeObservable(expected);
    }));
  });

  describe('loadLayerTemplates$', () => {
    it('should dispatch loadLayerTemplatesSuccess when response is ok', fakeAsync(() => {
      const layerTemplate: LayerTemplate = {
        id: 'layer template id',
        name: 'Layer template',
        description: 'description',
        industries: ['Mechanical', 'Electrical'],
        layers: undefined,
      };

      const serviceResponse: TC.ServiceResponse<TC.ListTreesResponse> = <any>{
        data: {
          items: [
            {
              id: layerTemplate.id,
              name: layerTemplate.name,
              metadata: { description: layerTemplate.description, industries: layerTemplate.industries },
            },
          ],
        },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'listTrees').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.loadLayerTemplates({ forestId: 'forestId' }) });

      const expected = hot('-a-|', {
        a: LayersActions.loadLayerTemplatesSuccess({
          layerTemplates: [layerTemplate],
        }),
      });

      expect(effects.loadLayerTemplates$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch loadLayerTemplatesFailure when response is not ok', fakeAsync(() => {
      const serviceResponse: TC.ServiceResponse<TC.ListTreesResponse> = <any>{
        data: {},
        response: <any>{ ok: false, status: 400, statusText: 'BAD_REQUEST' },
      };
      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'listTrees').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.loadLayerTemplates({ forestId: 'forestId' }) });

      const expected = hot('-a-|', {
        a: LayersActions.loadLayerTemplatesFailure({ error: 'BAD_REQUEST' }),
      });

      expect(effects.loadLayerTemplates$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(logsFacade.saveLog).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch loadLayerTemplatesSuccess on API error', fakeAsync(() => {
      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      spyOn(service, 'listTrees').and.returnValue(throwError('API Error'));

      actions = hot('-a-|', { a: LayersActions.loadLayerTemplates({ forestId: 'forestId' }) });

      expect(effects.loadLayerTemplates$).toBeObservable(
        hot('-a-|', { a: LayersActions.loadLayerTemplatesFailure({ error: 'API Error' }) })
      );
    }));
  });

  describe('createLayerTemplate$', () => {
    it('should dispatch createLayerTemplateSuccess when response is ok', fakeAsync(() => {
      const templateLayerNodesToCreate = [
        { nodeName: 'layer 1', metadata: { styleReferenceId: 'style-id-1' } },
        { nodeName: 'layer 2', metadata: { styleReferenceId: 'style-id-2' } },
      ];
      const layerTemplateToCreate: LayerTemplateToCreate = {
        name: 'Layer template',
        layers: templateLayerNodesToCreate,
        metadata: { description: 'description', industries: ['Mechanical', 'Electrical'] },
      };
      const layerTemplate: LayerTemplate = {
        id: 'layer template id',
        name: 'Layer template',
        description: 'description',
        industries: ['Mechanical', 'Electrical'],
        layers: undefined,
      };

      const serviceResponse: TC.ServiceResponse<TC.TreeResponse> = <any>{
        data: {
          id: 'layer template id',
          name: 'Layer template',
          metadata: { description: 'description', industries: ['Mechanical', 'Electrical'] },
        },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };

      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'createTreeWithRetry').and.returnValue(of(serviceResponse));

      actions = hot('a', { a: LayersActions.createLayerTemplate({ layerTemplateToCreate }) });

      const expected = hot('(bc)', {
        b: LayersActions.createLayerTemplateSuccess({ layerTemplate }),
        c: LayersActions.createLayerTemplateLayerNodes({
          layerTemplateId: layerTemplate.id,
          templateLayerNodesToCreate,
        }),
      });

      expect(effects.createLayerTemplate$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch createLayerTemplateFailure when response is not ok', fakeAsync(() => {
      const layerTemplateToCreate: LayerTemplateToCreate = {
        name: 'Layer template',
        layers: [],
        metadata: { description: 'description', industries: ['Mechanical', 'Electrical'] },
      };
      const serviceResponse: TC.ServiceResponse<TC.TreeResponse> = <any>{
        data: {},
        response: <any>{ ok: false, status: 400, statusText: 'BAD_REQUEST' },
      };

      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = spyOn(service, 'createTreeWithRetry').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.createLayerTemplate({ layerTemplateToCreate }) });

      const expected = hot('-a-|', {
        a: LayersActions.createLayerTemplateFailure({ error: 'BAD_REQUEST' }),
      });

      expect(effects.createLayerTemplate$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(logsFacade.saveLog).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch createLayerTemplateFailure on API error', fakeAsync(() => {
      const layerTemplateToCreate: LayerTemplateToCreate = {
        name: 'Layer template',
        layers: [],
        metadata: { description: 'description', industries: ['Mechanical', 'Electrical'] },
      };

      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      spyOn(service, 'createTreeWithRetry').and.returnValue(throwError('API Error'));

      actions = hot('-a-|', { a: LayersActions.createLayerTemplate({ layerTemplateToCreate }) });

      expect(effects.createLayerTemplate$).toBeObservable(
        hot('-a-|', { a: LayersActions.createLayerTemplateFailure({ error: 'API Error' }) })
      );
    }));
  });

  describe('createLayerTemplateLayerNodes$', () => {
    it('should dispatch createLayerTemplateLayerNodesSuccess when response is ok', fakeAsync(() => {
      const layerTemplateId = 'layer-template-id';
      const templateLayerNodesToCreate = [
        { nodeName: 'layer 1', metadata: { styleReferenceId: 'style-id-1' } },
        { nodeName: 'layer 2', metadata: { styleReferenceId: 'style-id-2' } },
      ];

      const layerNodes: LayerNode[] = [
        {
          id: 'layerId-1',
          forestId: 'forestId',
          treeId: 'layer-template-id',
          nodeName: 'layer 1',
          metadata: { styleReferenceId: 'style-id-1' },
          deleted: false,
        },
        {
          id: 'layerId-2',
          forestId: 'forestId',
          treeId: 'layer-template-id',
          nodeName: 'layer 2',
          metadata: { styleReferenceId: 'style-id-2' },
          deleted: false,
        },
      ];
      const serviceResponse: TC.ServiceResponse<TC.OrgChangesetResponseInline> = {
        data: {
          nodes: [
            {
              id: 'layerId-1',
              forestId: 'forestId',
              treeId: 'layer-template-id',
              name: 'layer 1',
              metadata: { styleReferenceId: 'style-id-1' },
              deleted: false,
            } as TC.NodeResponse,
            {
              id: 'layerId-2',
              forestId: 'forestId',
              treeId: 'layer-template-id',
              name: 'layer 2',
              metadata: { styleReferenceId: 'style-id-2' },
              deleted: false,
            } as TC.NodeResponse,
          ],
        } as TC.OrgChangesetResponseInline,
        response: { ok: true, status: 200, statusText: 'OK' } as Response,
      } as TC.ServiceResponse<TC.OrgChangesetResponseInline>;

      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const bulkUpdateNodesSpy = spyOn(service, 'bulkUpdateNodes').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', {
        a: LayersActions.createLayerTemplateLayerNodes({ layerTemplateId, templateLayerNodesToCreate }),
      });
      const expected = hot('-b-|', {
        b: LayersActions.createLayerTemplateLayerNodesSuccess({ layerTemplateId, layerNodes }),
      });

      expect(effects.createLayerTemplateLayerNodes$).toBeObservable(expected);
      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch createLayerTemplateLayerNodesFailure when response is not ok', fakeAsync(() => {
      const layerTemplateId = 'layer-template-id';
      const serviceResponse: TC.ServiceResponse<TC.OrgChangesetResponseInline> = {
        data: {} as TC.OrgChangesetResponseInline,
        response: (<any>{ ok: false, status: 400, statusText: 'BAD_REQUEST' }) as Response,
      } as TC.ServiceResponse<TC.OrgChangesetResponseInline>;

      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const bulkUpdateNodesSpy = spyOn(service, 'bulkUpdateNodes').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', {
        a: LayersActions.createLayerTemplateLayerNodes({ layerTemplateId, templateLayerNodesToCreate: [] }),
      });

      const expected = hot('-b-|', {
        b: LayersActions.createLayerTemplateLayerNodesFailure({ error: 'BAD_REQUEST' }),
      });

      expect(effects.createLayerTemplateLayerNodes$).toBeObservable(expected);
      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
      expect(logsFacade.saveLog).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch createLayerTemplateLayerNodesFailure on API error', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions = actionsSubject.asObservable();

      const layerTemplateId = 'layer-template-id';

      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const bulkUpdateNodesSpy = spyOn(service, 'bulkUpdateNodes').and.returnValue(throwError('API Error'));

      let emittedAction;
      effects.createLayerTemplateLayerNodes$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(
        LayersActions.createLayerTemplateLayerNodes({ layerTemplateId, templateLayerNodesToCreate: [] })
      );

      tick(2000);

      expect(emittedAction).toEqual(LayersActions.createLayerTemplateLayerNodesFailure({ error: 'API Error' }));
      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
      expect(logsFacade.saveLog).toHaveBeenCalledTimes(1);
    }));
  });

  describe('deleteLayerTemplate$', () => {
    it('should dispatch deleteLayerTemplateSuccess when response is ok', () => {
      const layerTemplateId = 'layer-template-id';

      const serviceResponse: TC.ServiceResponse<TC.TreeResponse> = <any>{
        data: {
          id: 'layer-template-id',
          name: 'Layer template',
          metadata: { description: 'description', industries: ['Mechanical', 'Electrical'] },
        },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };

      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const deleteTreeSpy = spyOn(service, 'deleteTree').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.deleteLayerTemplate({ layerTemplateId }) });

      const expected = hot('-a-|', {
        a: LayersActions.deleteLayerTemplateSuccess({
          deletedLayerTemplateId: layerTemplateId,
        }),
      });

      expect(effects.deleteLayerTemplate$).toBeObservable(expected);
      expect(deleteTreeSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch deleteLayerTemplateFailure when response is NOT ok', () => {
      const layerTemplateId = 'layer-template-id';

      const serviceResponse: TC.ServiceResponse<TC.TreeResponse> = <any>{
        data: {},
        response: <any>{ ok: false, status: 400, statusText: 'BAD_REQUEST' },
      };

      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const deleteTreeSpy = spyOn(service, 'deleteTree').and.returnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.deleteLayerTemplate({ layerTemplateId }) });

      const expected = hot('-a-|', {
        a: LayersActions.deleteLayerTemplateFailure({
          error: 'BAD_REQUEST',
        }),
      });

      expect(effects.deleteLayerTemplate$).toBeObservable(expected);
      expect(deleteTreeSpy).toHaveBeenCalledTimes(1);
      expect(logsFacade.saveLog).toHaveBeenCalledTimes(1);
    });

    it('should dispatch deleteLayerTemplateFailure on API error', () => {
      const layerTemplateId = 'layer-template-id';

      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const deleteTreeSpy = spyOn(service, 'deleteTree').and.returnValue(throwError('API Error'));

      actions = hot('-a-|', { a: LayersActions.deleteLayerTemplate({ layerTemplateId }) });

      expect(effects.deleteLayerTemplate$).toBeObservable(
        hot('-a-|', { a: LayersActions.deleteLayerTemplateFailure({ error: 'API Error' }) })
      );
      expect(deleteTreeSpy).toHaveBeenCalledTimes(1);
      expect(logsFacade.saveLog).toHaveBeenCalledTimes(1);
    });
  });
});
