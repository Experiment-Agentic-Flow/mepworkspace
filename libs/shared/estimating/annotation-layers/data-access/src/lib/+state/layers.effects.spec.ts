import { HttpErrorResponse } from '@angular/common/http';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import {
  LayerMetadata,
  LayerNode,
  LayerNodeToCreate,
  LayerNodeToUpdate,
  LayerTemplate,
  LayerTemplateToCreate,
  LayerTemplateToUpdate,
  LayerToImport,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import * as TC from 'trimble-connect-sdk';
import { LayersConfig } from '../config/layersConfig';
import { LayersOrganizerService } from '../services/layers-organizer.service';
import * as LayersActions from './layers.actions';
import { LayersEffects } from './layers.effects';
import { LayersFacade } from './layers.facade';

describe('LayersEffects', () => {
  let actions: Observable<any>;
  let effects: LayersEffects;
  let layersFacade: LayersFacade;
  let layersOrganizerService: LayersOrganizerService;
  let customerApi: CustomerApi;
  let estimatesApi: EstimatesApi;
  let toastService: MepToastService;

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
    customerApi = MockService(CustomerApi, {
      customerId$: of('customerId'),
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId$: of('estimateId'),
    });

    const layersConfig: LayersConfig = <any>{
      organizerURI: 'https://org-test.uri.com/v1/',
      environmentType: 'test',
    };

    layersOrganizerService = MockService(LayersOrganizerService);

    layersFacade = MockService(LayersFacade, {
      layers$: of(LAYERS_MOCK),
      activeForestId$: of('active-forest-id'),
      activeTreeId$: of('active-tree-id'),
      selectedLayerId$: of('active-layer-id'),
      layerTemplatesForestId$: of('layer-templates-forest-id'),
    });

    toastService = MockService(MepToastService);

    spyOnAllFunctions(toastService);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        LayersEffects,
        { provide: CustomerApi, useFactory: () => customerApi },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: LayersConfig, useFactory: () => layersConfig },
        { provide: LayersOrganizerService, useValue: layersOrganizerService },
        { provide: LayersFacade, useFactory: () => layersFacade },
        { provide: MepToastService, useFactory: () => toastService },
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

  describe('ngrxOnInitEffects', () => {
    it('should return an action of layersEffectsInit type', () => {
      const result = effects.ngrxOnInitEffects();

      expect(result.type).toEqual(LayersActions.layersEffectsInit.type);
    });
  });

  describe('initializeLayersForest$', () => {
    it('should dispatch initializeLayersForestSuccess when successful', fakeAsync(() => {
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

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = jest.spyOn(service, 'getTree').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.checkAndCreateLayersTree({ forestId: 'forestId', treeId: 'treeId' }) });

      const expected = hot('-a-|', { a: LayersActions.checkAndCreateLayersTreeSuccess({ treeDetail: treeResponse }) });
      expect(effects.checkAndCreateLayersTree$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch checkAndCreateLayersTreeFailure on generic HTTP Error', fakeAsync(() => {
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'getTree').mockReturnValue(throwError(new HttpErrorResponse({ error: <any>{} })));

      actions = hot('-a-|', { a: LayersActions.checkAndCreateLayersTree({ forestId: 'forestId', treeId: 'treeId' }) });

      const expected = hot('-a-|', { a: LayersActions.checkAndCreateLayersTreeFailure({ error: expect.anything() }) });
      expect(effects.checkAndCreateLayersTree$).toBeObservable(expected);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    }));

    it('should dispatch restoreLayerTree when API errorCode is DELETED', fakeAsync(() => {
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = jest.spyOn(service, 'getTree').mockReturnValue(throwError(<any>{ errorCode: 'DELETED' }));

      actions = hot('-a-|', { a: LayersActions.checkAndCreateLayersTree({ forestId: 'forestId', treeId: 'treeId' }) });

      const expected = hot('-a-|', {
        a: LayersActions.restoreLayerTree({ forestId: 'forestId', treeId: 'treeId' }),
      });

      expect(effects.checkAndCreateLayersTree$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch createLayerTree when API error response status is 404', fakeAsync(() => {
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = jest.spyOn(service, 'getTree').mockReturnValue(throwError(<any>{ response: { status: 404 } }));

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

    it('should dispatch createLayerTree when HTTP status is 404', fakeAsync(() => {
      const serviceResponse: TC.ServiceResponse<TC.TreeResponse> = <any>{
        data: null,
        response: <any>{ status: 404, statusText: 'NOT Found' },
      };

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = jest.spyOn(service, 'getTree').mockReturnValue(of(serviceResponse));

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

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = jest.spyOn(service, 'getTree').mockReturnValue(of(serviceResponse));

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

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'createTreeWithRetry').mockReturnValue(of(serviceResponse));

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

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'createTreeWithRetry').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', {
        a: LayersActions.createLayerTree({ forestId: 'forestId', treeId: 'treeId', customerId: 'customerId' }),
      });

      effects.createLayerTree$.subscribe((result) => expect(result.type).toEqual('[Layers] Create Layer Tree Failure'));
    }));

    it('should dispatch createLayerTreeFailure when HTTP Error', fakeAsync(() => {
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'createTreeWithRetry').mockReturnValue(throwError(new HttpErrorResponse({ error: <any>{} })));

      actions = hot('-a-|', {
        a: LayersActions.createLayerTree({ forestId: 'forestId', treeId: 'treeId', customerId: 'customerId' }),
      });

      effects.createLayerTree$.subscribe((result) => expect(result.type).toEqual('[Layers] Create Layer Tree Failure'));
    }));
  });

  describe('restoreLayerTree$', () => {
    it('should dispatch restoreLayerTreeSuccess when tree is restored', fakeAsync(() => {
      const treeResponse: TC.TreeResponse = <any>{
        id: 'tree-id',
        forestId: 'forest-id',
      };

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const restoreTreeSpy = jest.spyOn(service, 'restoreTree').mockReturnValue(of(treeResponse));

      actions = hot('-a-|', { a: LayersActions.restoreLayerTree({ forestId: 'forest-id', treeId: 'tree-id' }) });

      const expected = hot('-a-|', { a: LayersActions.restoreLayerTreeSuccess({ treeDetail: treeResponse }) });

      expect(effects.restoreLayerTree$).toBeObservable(expected);
      expect(restoreTreeSpy).toHaveBeenCalledWith('forest-id', 'tree-id');
    }));

    it('should dispatch restoreLayerTreeFailure when tree is not found', fakeAsync(() => {
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const restoreTreeSpy = jest.spyOn(service, 'restoreTree').mockReturnValue(of(null));

      actions = hot('-a-|', { a: LayersActions.restoreLayerTree({ forestId: 'forest-id', treeId: 'tree-id' }) });

      const expected = hot('-a-|', { a: LayersActions.restoreLayerTreeFailure({ error: 'Tree not found' }) });

      expect(effects.restoreLayerTree$).toBeObservable(expected);
      expect(restoreTreeSpy).toHaveBeenCalledWith('forest-id', 'tree-id');
    }));

    it('should dispatch restoreLayerTreeFailure on API error', fakeAsync(() => {
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const restoreTreeSpy = jest.spyOn(service, 'restoreTree').mockReturnValue(throwError('API Error'));

      actions = hot('-a-|', { a: LayersActions.restoreLayerTree({ forestId: 'forest-id', treeId: 'tree-id' }) });

      const expected = hot('-a-|', { a: LayersActions.restoreLayerTreeFailure({ error: 'API Error' }) });

      expect(effects.restoreLayerTree$).toBeObservable(expected);
      expect(restoreTreeSpy).toHaveBeenCalledWith('forest-id', 'tree-id');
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
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = jest.spyOn(service, 'createNode').mockReturnValue(of(serviceResponse));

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
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = jest.spyOn(service, 'createNode').mockReturnValue(of(serviceResponse));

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
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'createNode').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.addLayerNode({ layerName: 'nodeName', styleId: 'style-id-1' }) });
      effects.createNode$.subscribe((result) => expect(result.type).toEqual('[Layers] Add Layer Node Failure'));
    }));

    it('should dispatch addLayerNodeFailure when HTTP Error', fakeAsync(() => {
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'createNode').mockReturnValue(throwError(new HttpErrorResponse({ error: 'Error' })));
      actions = hot('-a-|', { a: LayersActions.addLayerNode({ layerName: 'nodeName', styleId: 'style-id-1' }) });
      effects.createNode$.subscribe((result) => expect(result.type).toEqual('[Layers] Add Layer Node Failure'));
    }));

    it('should dispatch addLayerNodeFailure when addLayerNode failed', fakeAsync(() => {
      const serviceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
        data: {},
        response: <any>{ ok: false, status: 500, statusText: 'error' },
      };
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = jest.spyOn(service, 'createNode').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.addLayerNode({ layerName: 'nodeName', styleId: 'style-id-1' }) });

      const expected = hot('-a-|', { a: LayersActions.addLayerNodeFailure({ error: 'error' }) });

      expect(effects.createNode$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should set layer name to layer Id when layer name is not set', fakeAsync(() => {
      const layerNode: LayerNode = {
        forestId: 'forestId',
        treeId: 'treeId',
        id: null,
        nodeName: undefined,
        deleted: false,
        metadata: <LayerMetadata>{
          styleReferenceId: 'style-id-1',
        },
      };

      const nodeId = 'layerId';
      const serviceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
        data: {
          forestId: layerNode.forestId,
          treeId: layerNode.treeId,
          id: nodeId,
          deleted: false,
          metadata: <LayerMetadata>{
            styleReferenceId: 'style-id-1',
          },
        },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      const layersService: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(layersService, 'createNode').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.addLayerNode({ layerName: undefined, styleId: 'style-id-1' }) });

      const expectedNode: LayerNode = {
        ...layerNode,
        id: nodeId,
        nodeName: nodeId,
      };

      const expected = hot('-a-|', { a: LayersActions.addLayerNodeSuccess({ node: expectedNode }) });

      expect(effects.createNode$).toBeObservable(expected);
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
      const layersOrganizerServiceSpy = jest
        .spyOn(layersOrganizerService, 'editNode')
        .mockReturnValue(of(serviceResponse));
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
      jest.spyOn(service, 'editNode').mockReturnValue(of(serviceResponse));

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

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'editNode').mockReturnValue(throwError('failed'));

      actions = hot('-a-|', {
        a: LayersActions.editLayerNode({ layerId: 'layer-id', layerName: 'nodeName', styleId: 'style-id-1' }),
      });

      effects.editLayerNode$.subscribe((result) => expect(result.type).toEqual('[Layers] Edit Layer Node Failure'));
    }));

    it('should set layer name to layer Id when layer name is not set', fakeAsync(() => {
      const layersFacadeStub: LayersFacade = TestBed.inject(LayersFacade);
      layersFacadeStub.activeForestId$ = of('active-forest-id');
      layersFacadeStub.activeTreeId$ = of('active-tree-id');

      const layerNode: LayerNode = {
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'nodeId',
      } as LayerNode;

      const serviceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
        data: {
          forestId: layerNode.forestId,
          treeId: layerNode.treeId,
          id: layerNode.id,
        },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      const layersService: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(layersService, 'editNode').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', {
        a: LayersActions.editLayerNode({ layerId: 'layer-id', layerName: 'name', styleId: 'style-id-1' }),
      });

      const expectedNode: LayerNode = {
        ...layerNode,
        nodeName: layerNode.id,
        metadata: {
          styleReferenceId: 'style-id-1',
        },
      };

      const expected = hot('-a-|', { a: LayersActions.editLayerNodeSuccess({ node: expectedNode }) });

      expect(effects.editLayerNode$).toBeObservable(expected);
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
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = jest.spyOn(service, 'listNodes').mockReturnValue(of(serviceResponse));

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
      jest.spyOn(toastService, 'error');
      const actionsSubject = new ReplaySubject<any>(1);
      actions = actionsSubject.asObservable();

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'listNodes').mockImplementation(() => {
        return throwError('failed load layers');
      });

      const layersEffects = TestBed.inject(LayersEffects);
      let emittedAction;
      layersEffects.loadLayerNodes$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(LayersActions.loadLayerNodes());

      tick(5000);
      expect(toastService.error).toHaveBeenCalledWith('layersDataAccess.loadLayersFailed');
      expect(emittedAction).toEqual(LayersActions.loadLayerNodesFailure({ error: 'failed load layers' }));
    }));

    it('should dispatch addLayerNodeFailure when data is empty', fakeAsync(() => {
      const serviceResponse: TC.ServiceResponse<TC.ListNodesResponse> = <any>{
        data: {},
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'listNodes').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.checkAndCreateLayersTreeSuccess({ treeDetail: <any>{} }) });

      effects.loadLayerNodes$.subscribe((result) => expect(result.type).toEqual('[Layers] Load Layer Nodes Failure'));
    }));

    it('should dispatch addLayerNodeFailure when addLayerNode failed', fakeAsync(() => {
      const serviceResponse: TC.ServiceResponse<TC.ListNodesResponse> = <any>{
        data: {},
        response: <any>{ ok: false, status: 500, statusText: 'error' },
      };
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = jest.spyOn(service, 'listNodes').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.loadLayerNodes() });

      const expected = hot('-a-|', { a: LayersActions.loadLayerNodesFailure({ error: 'error' }) });

      expect(effects.loadLayerNodes$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch addLayerNodeFailure when addLayerNode API Error', fakeAsync(() => {
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'listNodes').mockReturnValue(throwError('API Error'));

      actions = hot('-a-|', { a: LayersActions.loadLayerNodes() });

      effects.loadLayerNodes$.subscribe((result) => expect(result.type).toEqual('[Layers] Load Layer Nodes Failure'));
    }));

    it('should set layer name to layer Id when layer name is not set', fakeAsync(() => {
      const layerNode: LayerNode = {
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'layer-Id',
        nodeName: undefined,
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
            },
          ],
        },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      const layersService: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(layersService, 'listNodes').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.loadLayerNodes() });

      const expected = hot('-a-|', {
        a: LayersActions.loadLayerNodesSuccess({
          layerNodes: [
            {
              ...layerNode,
              nodeName: layerNode.id,
            },
          ],
        }),
      });

      expect(effects.loadLayerNodes$).toBeObservable(expected);
    }));
  });

  describe('deleteLayer$', () => {
    it('should dispatch deleteLayerSuccess', fakeAsync(() => {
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
        data: {
          forestId: layerNode.forestId,
          treeId: layerNode.treeId,
          id: layerNode.id,
        },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'deleteNode').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.deleteLayer() });

      effects.deleteLayer$.subscribe((result) => expect(result.type).toEqual('[Layers] Delete Layer Success'));
    }));

    it('should dispatch deleteLayerFailure', fakeAsync(() => {
      const serviceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
        response: <any>{ ok: false, status: 500, statusText: 'failure' },
      };
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'deleteNode').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.deleteLayer() });

      effects.deleteLayer$.subscribe((result) => expect(result.type).toEqual('[Layers] Delete Layer Failure'));
    }));

    it('should dispatch deleteLayerFailure on API error', fakeAsync(() => {
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'deleteNode').mockReturnValue(throwError('failed'));

      actions = hot('-a-|', { a: LayersActions.deleteLayer() });

      effects.deleteLayer$.subscribe((result) => expect(result.type).toEqual('[Layers] Delete Layer Failure'));
    }));
  });

  describe('editStyleForLayer$', () => {
    it('should dispatch setLayerStyleSuccess on edit node success', fakeAsync(() => {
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
      jest.spyOn(service, 'editNode').mockReturnValue(of(serviceResponse));

      actions = hot('a', {
        a: LayersActions.setLayerStyle({ layerName: 'nodeName', layerId: 'active-layer-id', styleId: 'style-id-1' }),
      });

      expect(effects.editStyleForLayer$).toBeObservable(
        hot('a', { a: LayersActions.setLayerStyleSuccess({ layerId: 'nodeId', styleId: 'style-id-1' }) })
      );
    }));

    it('should dispatch setLayerStyleFailure on edit node failure', fakeAsync(() => {
      const serviceResponse: TC.ServiceResponse<TC.NodeResponse> = <any>{
        response: <any>{ ok: false, status: 500, statusText: 'failure' },
      };
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'editNode').mockReturnValue(of(serviceResponse));

      actions = hot('a', {
        a: LayersActions.setLayerStyle({ layerName: 'nodeName', layerId: 'active-layer-id', styleId: 'style-id-1' }),
      });

      expect(effects.editStyleForLayer$).toBeObservable(
        hot('a', { a: LayersActions.setLayerStyleFailure({ error: 'failure' }) })
      );
    }));

    it('should dispatch setLayerStyleFailure on API error', fakeAsync(() => {
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'editNode').mockReturnValue(throwError('failed'));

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

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'bulkUpdateNodes').mockImplementation((updatedLayerNodes, forestId, treeId) => {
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
      jest.spyOn(service, 'bulkUpdateNodes').mockReturnValue(of(serviceResponse));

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
      jest.spyOn(service, 'bulkUpdateNodes').mockImplementation(() => {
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
    it('should dispatch an action to load layer nodes if layer nodes are updated', () => {
      actions = hot('-a-|', {
        a: LayersActions.bulkUpdateLayerNodesStylesSuccess({
          layerNodes: [
            {
              id: 'layer-1',
              forestId: 'forest-id',
              nodeName: 'node-name',
              treeId: 'tree-id',
              metadata: <LayerMetadata>{ styleReferenceId: 'new-style-1' },
            },
          ],
        }),
      });
      const expected = hot('-a-|', {
        a: LayersActions.loadLayerNodes(),
      });
      expect(effects.bulkUpdateLayerNodesStylesSuccess$).toBeObservable(expected);
    });

    it('should not dispatch an action to load layer nodes if no layer nodes are updated', () => {
      actions = hot('-a-|', {
        a: LayersActions.bulkUpdateLayerNodesStylesSuccess({
          layerNodes: [],
        }),
      });
      expect(effects.bulkUpdateLayerNodesStylesSuccess$).toBeObservable(cold('---|'));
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
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = jest.spyOn(service, 'listTrees').mockReturnValue(of(serviceResponse));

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
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = jest.spyOn(service, 'listTrees').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.loadLayerTemplates({ forestId: 'forestId' }) });

      const expected = hot('-a-|', {
        a: LayersActions.loadLayerTemplatesFailure({ error: 'BAD_REQUEST' }),
      });

      expect(effects.loadLayerTemplates$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    }));

    it('should dispatch loadLayerTemplatesSuccess on API error', fakeAsync(() => {
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'listTrees').mockReturnValue(throwError('API Error'));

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

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = jest.spyOn(service, 'createTreeWithRetry').mockReturnValue(of(serviceResponse));

      actions = hot('a', { a: LayersActions.createLayerTemplate({ layerTemplateToCreate }) });

      const expected = hot('(bc)', {
        b: LayersActions.createLayerTemplateSuccess({ layerTemplate }),
        c: LayersActions.changeLayerTemplateLayerNodes({
          layerTemplateId: layerTemplate.id,
          templateLayerNodesChanges: templateLayerNodesToCreate,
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

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const serviceSpy = jest.spyOn(service, 'createTreeWithRetry').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.createLayerTemplate({ layerTemplateToCreate }) });

      const expected = hot('-a-|', {
        a: LayersActions.createLayerTemplateFailure({ error: 'BAD_REQUEST' }),
      });

      expect(effects.createLayerTemplate$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    }));

    it('should dispatch createLayerTemplateFailure on API error', fakeAsync(() => {
      const layerTemplateToCreate: LayerTemplateToCreate = {
        name: 'Layer template',
        layers: [],
        metadata: { description: 'description', industries: ['Mechanical', 'Electrical'] },
      };

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'createTreeWithRetry').mockReturnValue(throwError('API Error'));

      actions = hot('-a-|', { a: LayersActions.createLayerTemplate({ layerTemplateToCreate }) });

      expect(effects.createLayerTemplate$).toBeObservable(
        hot('-a-|', { a: LayersActions.createLayerTemplateFailure({ error: 'API Error' }) })
      );
    }));
  });

  describe('updateLayerTemplate$', () => {
    it('should dispatch updateLayerTemplateSuccess when response is ok', fakeAsync(() => {
      const layerTemplateToUpdate: LayerTemplateToUpdate = {
        id: 'layer template id',
        name: 'Layer template',
        metadata: { description: 'description', industries: ['Mechanical', 'Electrical'] },
        layers: [
          { nodeName: 'layer 1', metadata: { styleReferenceId: 'style-id-1' } } as LayerNodeToUpdate,
          { nodeName: 'layer 2' } as LayerNodeToCreate,
        ],
      };
      const layerTemplate: LayerTemplate = {
        id: 'layer template id',
        name: 'Layer template',
        description: 'description',
        industries: ['Mechanical', 'Electrical'],
        layers: undefined,
      };

      const serviceResponse: TC.ServiceResponse<TC.TreeResponse> = {
        data: {
          id: 'layer template id',
          name: 'Layer template',
          metadata: { description: 'description', industries: ['Mechanical', 'Electrical'] },
        },
        response: { ok: true, status: 200, statusText: 'OK' },
      } as TC.ServiceResponse<TC.TreeResponse>;

      const layerOrganizerService: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const updateTreeWithRetrySpy = jest
        .spyOn(layerOrganizerService, 'updateTreeWithRetry')
        .mockReturnValue(of(serviceResponse));

      actions = hot('a', { a: LayersActions.updateLayerTemplate({ layerTemplateToUpdate }) });

      const expected = hot('(bc)', {
        b: LayersActions.updateLayerTemplateSuccess({ layerTemplate }),
        c: LayersActions.changeLayerTemplateLayerNodes({
          layerTemplateId: layerTemplate.id,
          templateLayerNodesChanges: layerTemplateToUpdate.layers,
        }),
      });

      expect(effects.updateLayerTemplate$).toBeObservable(expected);
      expect(updateTreeWithRetrySpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch updateLayerTemplateFailure when response is not ok', fakeAsync(() => {
      const layerTemplateToUpdate: LayerTemplateToUpdate = {
        id: 'layer template id',
        name: 'Layer template',
        metadata: { description: 'description', industries: ['Mechanical', 'Electrical'] },
        layers: [
          { nodeName: 'layer 1', metadata: { styleReferenceId: 'style-id-1' } } as LayerNodeToUpdate,
          { nodeName: 'layer 2' } as LayerNodeToCreate,
        ],
      };

      const serviceResponse: TC.ServiceResponse<TC.TreeResponse> = {
        data: {},
        response: { ok: false, status: 400, statusText: 'BAD_REQUEST' },
      } as TC.ServiceResponse<TC.TreeResponse>;

      const layerOrganizerService: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const updateTreeWithRetrySpy = jest
        .spyOn(layerOrganizerService, 'updateTreeWithRetry')
        .mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.updateLayerTemplate({ layerTemplateToUpdate }) });

      const expected = hot('-b-|', {
        b: LayersActions.updateLayerTemplateFailure({ error: 'BAD_REQUEST' }),
      });

      expect(effects.updateLayerTemplate$).toBeObservable(expected);
      expect(updateTreeWithRetrySpy).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    }));

    it('should dispatch updateLayerTemplateFailure on API error', fakeAsync(() => {
      const layerTemplateToUpdate: LayerTemplateToUpdate = {
        id: 'layer template id',
        name: 'Layer template',
        metadata: { description: 'description', industries: ['Mechanical', 'Electrical'] },
        layers: [],
      };

      const layerOrganizerService: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const updateTreeWithRetrySpy = jest
        .spyOn(layerOrganizerService, 'updateTreeWithRetry')
        .mockReturnValue(throwError('API Error'));

      actions = hot('-a-|', { a: LayersActions.updateLayerTemplate({ layerTemplateToUpdate }) });

      expect(effects.updateLayerTemplate$).toBeObservable(
        hot('-b-|', { b: LayersActions.updateLayerTemplateFailure({ error: 'API Error' }) })
      );
      expect(updateTreeWithRetrySpy).toHaveBeenCalledTimes(1);
    }));
  });

  describe('changeLayerTemplateLayerNodes$', () => {
    it('should dispatch changeLayerTemplateLayerNodesSuccess when response is ok', fakeAsync(() => {
      const layerTemplateId = 'layer-template-id';
      const templateLayerChangedNodes = [
        { id: 'layerId-1', nodeName: 'layer 1', metadata: { styleReferenceId: 'style-id-1' } },
        { id: 'layerId-2', nodeName: 'layer 2', metadata: { styleReferenceId: 'style-id-2' } },
        { id: 'layerId-3', nodeName: 'layer 3', metadata: { styleReferenceId: 'style-id-3' }, deleted: true },
      ];

      const nodesResponse: TC.NodeResponse[] = [
        {
          id: 'layerId-1',
          forestId: 'forestId',
          treeId: layerTemplateId,
          name: 'layer 1',
          metadata: { styleReferenceId: 'style-id-1' },
          deleted: false,
        } as TC.NodeResponse,
        {
          id: 'layerId-2',
          forestId: 'forestId',
          treeId: layerTemplateId,
          name: 'layer 2',
          metadata: { styleReferenceId: 'style-id-2' },
          deleted: false,
        } as TC.NodeResponse,
      ];
      const serviceResponse: TC.ServiceResponse<TC.OrgChangesetResponseInline> = {
        data: { nodes: nodesResponse } as TC.OrgChangesetResponseInline,
        response: { ok: true, status: 200, statusText: 'OK' } as Response,
      } as TC.ServiceResponse<TC.OrgChangesetResponseInline>;

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const bulkUpdateNodesSpy = jest.spyOn(service, 'bulkUpdateNodes').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', {
        a: LayersActions.changeLayerTemplateLayerNodes({
          layerTemplateId,
          templateLayerNodesChanges: templateLayerChangedNodes,
        }),
      });

      const layerNodes: LayerNode[] = nodesResponse.map((responseNode) => {
        const { forestId, id, name: nodeName, treeId, deleted, metadata } = responseNode;
        return { forestId, id, nodeName, treeId, deleted, metadata };
      });
      const expected = hot('-b-|', {
        b: LayersActions.changeLayerTemplateLayerNodesSuccess({ layerTemplateId, layerNodes }),
      });

      expect(effects.changeLayerTemplateLayerNodes$).toBeObservable(expected);

      const bulkUpdateNodes_LayerNodesArg: LayerNode[] = templateLayerChangedNodes.map((node) => {
        return { ...node, forestId: 'layer-templates-forest-id', treeId: layerTemplateId } as LayerNode;
      });
      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
      expect(bulkUpdateNodesSpy).toHaveBeenCalledWith(
        bulkUpdateNodes_LayerNodesArg,
        'layer-templates-forest-id',
        layerTemplateId
      );
    }));

    it('should dispatch changeLayerTemplateLayerNodesFailure when response is not ok', fakeAsync(() => {
      const layerTemplateId = 'layer-template-id';
      const serviceResponse: TC.ServiceResponse<TC.OrgChangesetResponseInline> = {
        data: {} as TC.OrgChangesetResponseInline,
        response: (<any>{ ok: false, status: 400, statusText: 'BAD_REQUEST' }) as Response,
      } as TC.ServiceResponse<TC.OrgChangesetResponseInline>;

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const bulkUpdateNodesSpy = jest.spyOn(service, 'bulkUpdateNodes').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', {
        a: LayersActions.changeLayerTemplateLayerNodes({ layerTemplateId, templateLayerNodesChanges: [] }),
      });

      const expected = hot('-b-|', {
        b: LayersActions.changeLayerTemplateLayerNodesFailure({ error: 'BAD_REQUEST' }),
      });

      expect(effects.changeLayerTemplateLayerNodes$).toBeObservable(expected);
      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch changeLayerTemplateLayerNodesFailure on API error', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions = actionsSubject.asObservable();

      const layerTemplateId = 'layer-template-id';
      const layersOrganizerService: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const bulkUpdateNodesSpy = jest
        .spyOn(layersOrganizerService, 'bulkUpdateNodes')
        .mockReturnValue(throwError('API Error'));

      let emittedAction;
      effects.changeLayerTemplateLayerNodes$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(
        LayersActions.changeLayerTemplateLayerNodes({ layerTemplateId, templateLayerNodesChanges: [] })
      );

      tick(2000);

      expect(emittedAction).toEqual(LayersActions.changeLayerTemplateLayerNodesFailure({ error: 'API Error' }));
      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    }));
  });

  describe('loadLayerTemplateLayerNodes$', () => {
    it('should dispatch loadLayerTemplateLayerNodesSuccess when response is ok', fakeAsync(() => {
      const layerTemplateId = 'layer-template-id';
      const nodesResponse: TC.NodeResponse[] = [
        {
          id: 'layerId-1',
          forestId: 'forestId',
          treeId: 'layer-template-id',
          name: 'layer 1',
          metadata: { styleReferenceId: 'styleReferenceId_1' },
          deleted: false,
        } as TC.NodeResponse,
        {
          id: 'layerId-2',
          forestId: 'forestId',
          treeId: 'layer-template-id',
          name: 'layer 2',
          metadata: { styleReferenceId: 'styleReferenceId_2' },
          deleted: false,
        } as TC.NodeResponse,
      ];
      const layerNodes: LayerNode[] = nodesResponse.map((responseNode) => {
        const { forestId, id, name: nodeName, treeId, deleted, metadata } = responseNode;
        return { forestId, id, nodeName, treeId, deleted, metadata };
      });

      const serviceResponse: TC.ServiceResponse<TC.ListNodesResponse> = {
        data: { items: nodesResponse } as TC.ListNodesResponse,
        response: { ok: true, status: 200, statusText: 'OK' } as Response,
      } as TC.ServiceResponse<TC.ListNodesResponse>;

      const layersOrganizerService: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const listNodesSpy = jest.spyOn(layersOrganizerService, 'listNodes').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', {
        a: LayersActions.loadLayerTemplateLayerNodes({ layerTemplateId }),
      });

      const expected = hot('-b-|', {
        b: LayersActions.loadLayerTemplateLayerNodesSuccess({ layerTemplateId, layerNodes }),
      });

      expect(effects.loadLayerTemplateLayerNodes$).toBeObservable(expected);
      expect(listNodesSpy).toHaveBeenCalledTimes(1);
      expect(listNodesSpy).toHaveBeenCalledWith('layer-templates-forest-id', layerTemplateId, false);
    }));

    it('should dispatch loadLayerTemplateLayerNodesFailure when response is not ok', fakeAsync(() => {
      const layerTemplateId = 'layer-template-id';
      const serviceResponse: TC.ServiceResponse<TC.ListNodesResponse> = <any>{
        data: {},
        response: <any>{ ok: false, status: 400, statusText: 'BAD_REQUEST' },
      };
      const layerOrganizerService: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const listNodesSpy = jest.spyOn(layerOrganizerService, 'listNodes').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', {
        a: LayersActions.loadLayerTemplateLayerNodes({ layerTemplateId }),
      });

      const expected = hot('-b-|', {
        b: LayersActions.loadLayerTemplateLayerNodesFailure({ error: 'BAD_REQUEST' }),
      });

      expect(effects.loadLayerTemplateLayerNodes$).toBeObservable(expected);
      expect(listNodesSpy).toHaveBeenCalledWith('layer-templates-forest-id', layerTemplateId, false);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    }));

    it('should dispatch loadLayerTemplateLayerNodesFailure on API error', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions = actionsSubject.asObservable();

      const layerTemplateId = 'layer-template-id';
      const layerOrganizerService: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const listNodesSpy = jest.spyOn(layerOrganizerService, 'listNodes').mockReturnValue(throwError('API Error'));

      let emittedAction;
      effects.loadLayerTemplateLayerNodes$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(LayersActions.loadLayerTemplateLayerNodes({ layerTemplateId }));

      tick(2000);

      expect(emittedAction).toEqual(LayersActions.loadLayerTemplateLayerNodesFailure({ error: 'API Error' }));

      expect(listNodesSpy).toHaveBeenCalledWith('layer-templates-forest-id', layerTemplateId, false);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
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
      const deleteTreeSpy = jest.spyOn(service, 'deleteTree').mockReturnValue(of(serviceResponse));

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
      const deleteTreeSpy = jest.spyOn(service, 'deleteTree').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.deleteLayerTemplate({ layerTemplateId }) });

      const expected = hot('-a-|', {
        a: LayersActions.deleteLayerTemplateFailure({
          error: 'BAD_REQUEST',
        }),
      });

      expect(effects.deleteLayerTemplate$).toBeObservable(expected);
      expect(deleteTreeSpy).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    });

    it('should dispatch deleteLayerTemplateFailure on API error', () => {
      const layerTemplateId = 'layer-template-id';

      var service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const deleteTreeSpy = jest.spyOn(service, 'deleteTree').mockReturnValue(throwError('API Error'));

      actions = hot('-a-|', { a: LayersActions.deleteLayerTemplate({ layerTemplateId }) });

      expect(effects.deleteLayerTemplate$).toBeObservable(
        hot('-a-|', { a: LayersActions.deleteLayerTemplateFailure({ error: 'API Error' }) })
      );
      expect(deleteTreeSpy).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    });
  });

  describe('importLayersFromLayerTemplate$', () => {
    it('should dispatch importLayersFromLayerTemplateSuccess when response is ok', fakeAsync(() => {
      const layerTemplateId = 'layer-template-id';
      const nodesResponse: TC.NodeResponse[] = [
        {
          id: 'layerId-1',
          forestId: 'forestId',
          treeId: layerTemplateId,
          name: 'layer 1',
          metadata: { styleReferenceId: 'style-id-1' },
          deleted: false,
        } as TC.NodeResponse,
      ];

      const serviceResponse: TC.ServiceResponse<TC.OrgChangesetResponseInline> = {
        data: { nodes: nodesResponse } as TC.OrgChangesetResponseInline,
        response: { ok: true, status: 200, statusText: 'OK' } as Response,
      } as TC.ServiceResponse<TC.OrgChangesetResponseInline>;
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const bulkUpdateNodesSpy = jest.spyOn(service, 'bulkUpdateNodes').mockReturnValue(of(serviceResponse));

      const layersToImport: LayerToImport[] = [
        {
          name: 'layer name to import',
          metadata: { styleReferenceId: 'style-id-1' },
        },
      ];
      actions = hot('-a-|', {
        a: LayersActions.importLayersFromLayerTemplate({ layersToImport }),
      });

      const importedLayers: LayerNode[] = nodesResponse.map((responseNode) => {
        const { forestId, id, name: nodeName, treeId, deleted, metadata } = responseNode;
        return { forestId, id, nodeName, treeId, deleted, metadata };
      });
      const expected = hot('-a-|', {
        a: LayersActions.importLayersFromLayerTemplateSuccess({ importedLayers }),
      });

      expect(effects.importLayersFromLayerTemplate$).toBeObservable(expected);
      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch importLayersFromLayerTemplateFailure when response is not ok', fakeAsync(() => {
      const serviceResponse: TC.ServiceResponse<TC.OrgChangesetResponseInline> = {
        data: {},
        response: { ok: false, status: 400, statusText: 'BAD_REQUEST' } as Response,
      } as TC.ServiceResponse<TC.OrgChangesetResponseInline>;

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const bulkUpdateNodesSpy = jest.spyOn(service, 'bulkUpdateNodes').mockReturnValue(of(serviceResponse));

      const layersToImport: LayerToImport[] = [
        {
          name: 'layer name to import',
          metadata: { styleReferenceId: 'style-id-1' },
        },
      ];
      actions = hot('-a-|', {
        a: LayersActions.importLayersFromLayerTemplate({ layersToImport }),
      });

      const expected = hot('-a-|', {
        a: LayersActions.importLayersFromLayerTemplateFailure({ error: 'BAD_REQUEST' }),
      });

      expect(effects.importLayersFromLayerTemplate$).toBeObservable(expected);
      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    }));

    it('should dispatch importLayersFromLayerTemplateFailure on API error', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions = actionsSubject.asObservable();

      const layersToImport: LayerToImport[] = [
        {
          name: 'layer name to import',
          metadata: { styleReferenceId: 'style-id-1' },
        },
      ];

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const bulkUpdateNodesSpy = jest.spyOn(service, 'bulkUpdateNodes').mockReturnValue(throwError('API Error'));

      let emittedAction;
      effects.importLayersFromLayerTemplate$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(LayersActions.importLayersFromLayerTemplate({ layersToImport }));

      tick(2000);

      expect(emittedAction).toEqual(LayersActions.importLayersFromLayerTemplateFailure({ error: 'API Error' }));
      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    }));
  });

  describe('importLayersFromLayerTemplateSuccess$', () => {
    it('should dispatch loadLayerNodes', () => {
      actions = hot('-a-|', { a: LayersActions.importLayersFromLayerTemplateSuccess({ importedLayers: [] }) });
      const expected = hot('-a-|', {
        a: LayersActions.loadLayerNodes(),
      });
      expect(effects.importLayersFromLayerTemplateSuccess$).toBeObservable(expected);
    });
  });
});
