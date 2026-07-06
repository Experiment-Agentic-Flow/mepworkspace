import { HttpErrorResponse } from '@angular/common/http';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import {
  Layer,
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
import { AnnotationLayersService } from '../services/annotation-layers.service';
import { LayersOrganizerService } from '../services/layers-organizer.service';
import * as LayersActions from './layers.actions';
import { LayersEffects } from './layers.effects';
import { LayersFacade } from './layers.facade';
import { signal } from '@angular/core';

describe('LayersEffects', () => {
  let actions: Observable<any>;
  let effects: LayersEffects;
  let layersFacade: LayersFacade;
  let layersOrganizerService: LayersOrganizerService;
  let annotationLayersService: AnnotationLayersService;
  let customerApi: CustomerApi;
  let estimatesApi: EstimatesApi;
  let toastService: MepToastService;

  const LAYERS_MOCK: Layer[] = [
    { id: 'layer-1', name: 'node-name', estimateId: 'estimateId', styleId: 'style-1' },
    { id: 'layer-2', name: 'node-name-2', estimateId: 'estimateId', styleId: 'style-2' },
  ];

  beforeEach(() => {
    customerApi = MockService(CustomerApi, {
      customerId$: of('customerId'),
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId$: of('estimateId'),
      selectedEstimateId: signal('estimateId'),
    });

    const layersConfig: LayersConfig = <any>{
      organizerURI: 'https://org-test.uri.com/v1/',
      environmentType: 'test',
    };

    layersOrganizerService = MockService(LayersOrganizerService);
    annotationLayersService = MockService(AnnotationLayersService);

    layersFacade = MockService(LayersFacade, {
      layers$: of(LAYERS_MOCK),
      activeForestId$: of('active-forest-id'),
      activeTreeId$: of('active-tree-id'),
      selectedLayerId$: of('active-layer-id'),
      selectedLayerId: signal('active-layer-id'),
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
        { provide: AnnotationLayersService, useValue: annotationLayersService },
        { provide: LayersFacade, useFactory: () => layersFacade },
        { provide: MepToastService, useFactory: () => toastService },
        provideMockActions(() => actions),
        provideMockStore(),
      ],
    });

    effects = TestBed.inject(LayersEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('ngrxOnInitEffects', () => {
    it('should return an action of layersEffectsInit type', () => {
      const result = effects.ngrxOnInitEffects();
      expect(result.type).toEqual(LayersActions.layersEffectsInit.type);
    });
  });

  // --- Layer CRUD effects (via AnnotationLayersService) ---

  describe('createLayer$', () => {
    it('should dispatch addLayerNodeSuccess', fakeAsync(() => {
      const createdLayer: Layer = { id: 'new-id', name: 'New Layer', estimateId: 'estimateId', styleId: 'style-1' };
      jest.spyOn(annotationLayersService, 'create').mockReturnValue(of(createdLayer));

      actions = hot('-a-|', { a: LayersActions.addLayerNode({ layerName: 'New Layer', styleId: 'style-1' }) });

      const expected = hot('-a-|', { a: LayersActions.addLayerNodeSuccess({ layer: createdLayer }) });
      expect(effects.createLayer$).toBeObservable(expected);
    }));

    it('should dispatch addLayerNodeFailure on error', fakeAsync(() => {
      jest
        .spyOn(annotationLayersService, 'create')
        .mockReturnValue(throwError(new HttpErrorResponse({ error: 'err' })));

      actions = hot('-a-|', { a: LayersActions.addLayerNode({ layerName: 'New Layer', styleId: 'style-1' }) });

      effects.createLayer$.subscribe((result) => expect(result.type).toEqual('[Layers] Add Layer Node Failure'));
    }));
  });

  describe('editLayer$', () => {
    it('should dispatch editLayerNodeSuccess', fakeAsync(() => {
      const updatedLayer: Layer = { id: 'layer-1', name: 'Updated', estimateId: 'estimateId', styleId: 'new-style' };
      jest.spyOn(annotationLayersService, 'patch').mockReturnValue(of(updatedLayer));

      actions = hot('-a-|', {
        a: LayersActions.editLayerNode({ layerId: 'layer-1', layerName: 'Updated', styleId: 'new-style' }),
      });

      const expected = hot('-a-|', { a: LayersActions.editLayerNodeSuccess({ layer: updatedLayer }) });
      expect(effects.editLayer$).toBeObservable(expected);
    }));

    it('should dispatch editLayerNodeFailure on error', fakeAsync(() => {
      jest.spyOn(annotationLayersService, 'patch').mockReturnValue(throwError('failed'));

      actions = hot('-a-|', {
        a: LayersActions.editLayerNode({ layerId: 'layer-1', layerName: 'Updated', styleId: 'new-style' }),
      });

      effects.editLayer$.subscribe((result) => expect(result.type).toEqual('[Layers] Edit Layer Node Failure'));
    }));

    it('should patch with styleId null when styleId is undefined', fakeAsync(() => {
      const updatedLayer: Layer = { id: 'layer-1', name: 'Updated', estimateId: 'estimateId', styleId: null };
      const patchSpy = jest.spyOn(annotationLayersService, 'patch').mockReturnValue(of(updatedLayer));

      const actionsSubject = new ReplaySubject<any>(1);
      actions = actionsSubject.asObservable();

      let emittedAction;
      effects.editLayer$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(
        LayersActions.editLayerNode({ layerId: 'layer-1', layerName: 'Updated', styleId: undefined })
      );
      tick(1000);

      expect(emittedAction.type).toEqual('[Layers] Edit Layer Node Success');

      expect(patchSpy).toHaveBeenCalledWith('layer-1', 'estimateId', {
        name: 'Updated',
        styleId: null,
      });
    }));
  });

  describe('loadLayers$', () => {
    it('should dispatch loadLayerNodesSuccess', fakeAsync(() => {
      const layers: Layer[] = [{ id: 'layer-1', name: 'Layer 1', estimateId: 'estimateId', styleId: 'style-1' }];
      jest.spyOn(annotationLayersService, 'getByEstimateId').mockReturnValue(of(layers));

      actions = hot('-a-|', { a: LayersActions.loadLayerNodes() });

      const expected = hot('-a-|', { a: LayersActions.loadLayerNodesSuccess({ layers }) });
      expect(effects.loadLayers$).toBeObservable(expected);
    }));

    it('should dispatch loadLayerNodesFailure on error', fakeAsync(() => {
      jest.spyOn(annotationLayersService, 'getByEstimateId').mockReturnValue(throwError('failed'));

      const actionsSubject = new ReplaySubject<any>(1);
      actions = actionsSubject.asObservable();

      let emittedAction;
      effects.loadLayers$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(LayersActions.loadLayerNodes());
      tick(5000);

      expect(emittedAction).toEqual(LayersActions.loadLayerNodesFailure({ error: 'failed' }));
    }));
  });

  describe('deleteLayer$', () => {
    it('should dispatch deleteLayerSuccess', fakeAsync(() => {
      jest.spyOn(annotationLayersService, 'delete').mockReturnValue(of(undefined));

      actions = hot('-a-|', { a: LayersActions.deleteLayer() });

      effects.deleteLayer$.subscribe((result) => {
        expect(result.type).toEqual('[Layers] Delete Layer Success');
        expect((result as any).layerId).toEqual('active-layer-id');
      });
    }));

    it('should dispatch deleteLayerFailure on error', fakeAsync(() => {
      jest.spyOn(annotationLayersService, 'delete').mockReturnValue(throwError('failed'));

      actions = hot('-a-|', { a: LayersActions.deleteLayer() });

      effects.deleteLayer$.subscribe((result) => expect(result.type).toEqual('[Layers] Delete Layer Failure'));
    }));
  });

  describe('editStyleForLayer$', () => {
    it('should dispatch setLayerStyleSuccess', fakeAsync(() => {
      const updatedLayer: Layer = { id: 'layer-1', name: 'Layer', estimateId: 'estimateId', styleId: 'new-style' };
      jest.spyOn(annotationLayersService, 'patch').mockReturnValue(of(updatedLayer));

      actions = hot('a', {
        a: LayersActions.setLayerStyle({ layerName: 'Layer', layerId: 'layer-1', styleId: 'new-style' }),
      });

      expect(effects.editStyleForLayer$).toBeObservable(
        hot('a', { a: LayersActions.setLayerStyleSuccess({ layerId: 'layer-1', styleId: 'new-style' }) })
      );
    }));

    it('should dispatch setLayerStyleFailure on error', fakeAsync(() => {
      jest.spyOn(annotationLayersService, 'patch').mockReturnValue(throwError('failed'));

      actions = hot('a', {
        a: LayersActions.setLayerStyle({ layerName: 'Layer', layerId: 'layer-1', styleId: 'new-style' }),
      });

      expect(effects.editStyleForLayer$).toBeObservable(
        hot('a', { a: LayersActions.setLayerStyleFailure({ error: 'failed' }) })
      );
    }));
  });

  describe('bulkUpdateLayerNodesStyles$', () => {
    it('should dispatch bulkUpdateLayerNodesStylesSuccess', fakeAsync(() => {
      const stylesMap = { 'style-1': 'new-style-1', 'style-2': 'new-style-2' };
      const updatedLayer1: Layer = {
        id: 'layer-1',
        name: 'node-name',
        estimateId: 'estimateId',
        styleId: 'new-style-1',
      };
      const updatedLayer2: Layer = {
        id: 'layer-2',
        name: 'node-name-2',
        estimateId: 'estimateId',
        styleId: 'new-style-2',
      };

      jest.spyOn(annotationLayersService, 'patch').mockImplementation((id) => {
        if (id === 'layer-1') return of(updatedLayer1);
        return of(updatedLayer2);
      });

      const actionsSubject = new ReplaySubject<any>(1);
      actions = actionsSubject.asObservable();

      let emittedAction;
      const layerEffects = TestBed.inject(LayersEffects);
      layerEffects.bulkUpdateLayerNodesStyles$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(LayersActions.bulkUpdateLayerNodesStyles({ stylesMap }));
      tick(1000);

      expect(emittedAction).toEqual(
        LayersActions.bulkUpdateLayerNodesStylesSuccess({ layers: [updatedLayer1, updatedLayer2] })
      );
    }));

    it('should dispatch bulkUpdateLayerNodesStylesSuccess with empty when no matching layers', fakeAsync(() => {
      const stylesMap = { 'non-existent-style': 'new-style' };

      actions = hot('a', { a: LayersActions.bulkUpdateLayerNodesStyles({ stylesMap }) });

      const layerEffects = TestBed.inject(LayersEffects);
      expect(layerEffects.bulkUpdateLayerNodesStyles$).toBeObservable(
        hot('a', { a: LayersActions.bulkUpdateLayerNodesStylesSuccess({ layers: [] }) })
      );
    }));

    it('should dispatch bulkUpdateLayerNodesStylesFailure on error', fakeAsync(() => {
      const stylesMap = { 'style-1': 'new-style-1' };
      const error = new Error('failure');
      jest.spyOn(annotationLayersService, 'patch').mockReturnValue(throwError(error));

      const actionsSubject = new ReplaySubject<any>(1);
      actions = actionsSubject.asObservable();

      let emittedAction;
      const layerEffects = TestBed.inject(LayersEffects);
      layerEffects.bulkUpdateLayerNodesStyles$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(LayersActions.bulkUpdateLayerNodesStyles({ stylesMap }));
      tick(2000);

      expect(emittedAction).toEqual(LayersActions.bulkUpdateLayerNodesStylesFailure({ error }));
    }));
  });

  // --- Layer Template effects (via LayersOrganizerService) ---

  describe('initializeLayerTemplatesForest$', () => {
    it('should dispatch initializeLayerTemplatesForestSuccess', fakeAsync(() => {
      actions = hot('-a-|', { a: LayersActions.initializeLayerTemplatesForest() });
      const forestId = 'MepLayerTemplatesCustomerForest_customerId_test';
      const expected = hot('-a-|', { a: LayersActions.initializeLayerTemplatesForestSuccess({ forestId }) });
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
        a: LayersActions.loadLayerTemplatesSuccess({ layerTemplates: [layerTemplate] }),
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
      jest.spyOn(service, 'listTrees').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.loadLayerTemplates({ forestId: 'forestId' }) });

      const expected = hot('-a-|', {
        a: LayersActions.loadLayerTemplatesFailure({ error: 'BAD_REQUEST' }),
      });

      expect(effects.loadLayerTemplates$).toBeObservable(expected);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    }));

    it('should dispatch loadLayerTemplatesFailure on API error', fakeAsync(() => {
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
      jest.spyOn(service, 'createTreeWithRetry').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.createLayerTemplate({ layerTemplateToCreate }) });

      const expected = hot('-a-|', {
        a: LayersActions.createLayerTemplateFailure({ error: 'BAD_REQUEST' }),
      });

      expect(effects.createLayerTemplate$).toBeObservable(expected);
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

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const spy = jest.spyOn(service, 'updateTreeWithRetry').mockReturnValue(of(serviceResponse));

      actions = hot('a', { a: LayersActions.updateLayerTemplate({ layerTemplateToUpdate }) });

      const expected = hot('(bc)', {
        b: LayersActions.updateLayerTemplateSuccess({ layerTemplate }),
        c: LayersActions.changeLayerTemplateLayerNodes({
          layerTemplateId: layerTemplate.id,
          templateLayerNodesChanges: layerTemplateToUpdate.layers,
        }),
      });

      expect(effects.updateLayerTemplate$).toBeObservable(expected);
      expect(spy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch updateLayerTemplateFailure when response is not ok', fakeAsync(() => {
      const layerTemplateToUpdate: LayerTemplateToUpdate = {
        id: 'layer template id',
        name: 'Layer template',
        metadata: { description: 'description', industries: ['Mechanical', 'Electrical'] },
        layers: [],
      };

      const serviceResponse: TC.ServiceResponse<TC.TreeResponse> = {
        data: {},
        response: { ok: false, status: 400, statusText: 'BAD_REQUEST' },
      } as TC.ServiceResponse<TC.TreeResponse>;

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'updateTreeWithRetry').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.updateLayerTemplate({ layerTemplateToUpdate }) });

      const expected = hot('-b-|', { b: LayersActions.updateLayerTemplateFailure({ error: 'BAD_REQUEST' }) });

      expect(effects.updateLayerTemplate$).toBeObservable(expected);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    }));

    it('should dispatch updateLayerTemplateFailure on API error', fakeAsync(() => {
      const layerTemplateToUpdate: LayerTemplateToUpdate = {
        id: 'layer template id',
        name: 'Layer template',
        metadata: { description: 'description', industries: ['Mechanical', 'Electrical'] },
        layers: [],
      };

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'updateTreeWithRetry').mockReturnValue(throwError('API Error'));

      actions = hot('-a-|', { a: LayersActions.updateLayerTemplate({ layerTemplateToUpdate }) });

      expect(effects.updateLayerTemplate$).toBeObservable(
        hot('-b-|', { b: LayersActions.updateLayerTemplateFailure({ error: 'API Error' }) })
      );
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
      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch changeLayerTemplateLayerNodesFailure when response is not ok', fakeAsync(() => {
      const layerTemplateId = 'layer-template-id';
      const serviceResponse: TC.ServiceResponse<TC.OrgChangesetResponseInline> = {
        data: {} as TC.OrgChangesetResponseInline,
        response: (<any>{ ok: false, status: 400, statusText: 'BAD_REQUEST' }) as Response,
      } as TC.ServiceResponse<TC.OrgChangesetResponseInline>;

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'bulkUpdateNodes').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', {
        a: LayersActions.changeLayerTemplateLayerNodes({ layerTemplateId, templateLayerNodesChanges: [] }),
      });

      const expected = hot('-b-|', {
        b: LayersActions.changeLayerTemplateLayerNodesFailure({ error: 'BAD_REQUEST' }),
      });

      expect(effects.changeLayerTemplateLayerNodes$).toBeObservable(expected);
    }));

    it('should dispatch changeLayerTemplateLayerNodesFailure on API error', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions = actionsSubject.asObservable();

      const layerTemplateId = 'layer-template-id';
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'bulkUpdateNodes').mockReturnValue(throwError('API Error'));

      let emittedAction;
      effects.changeLayerTemplateLayerNodes$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(
        LayersActions.changeLayerTemplateLayerNodes({ layerTemplateId, templateLayerNodesChanges: [] })
      );
      tick(2000);

      expect(emittedAction).toEqual(LayersActions.changeLayerTemplateLayerNodesFailure({ error: 'API Error' }));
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
      ];
      const layerNodes: LayerNode[] = nodesResponse.map((responseNode) => {
        const { forestId, id, name: nodeName, treeId, deleted, metadata } = responseNode;
        return { forestId, id, nodeName, treeId, deleted, metadata };
      });

      const serviceResponse: TC.ServiceResponse<TC.ListNodesResponse> = {
        data: { items: nodesResponse } as TC.ListNodesResponse,
        response: { ok: true, status: 200, statusText: 'OK' } as Response,
      } as TC.ServiceResponse<TC.ListNodesResponse>;

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const listNodesSpy = jest.spyOn(service, 'listNodes').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.loadLayerTemplateLayerNodes({ layerTemplateId }) });

      const expected = hot('-b-|', {
        b: LayersActions.loadLayerTemplateLayerNodesSuccess({ layerTemplateId, layerNodes }),
      });

      expect(effects.loadLayerTemplateLayerNodes$).toBeObservable(expected);
      expect(listNodesSpy).toHaveBeenCalledWith('layer-templates-forest-id', layerTemplateId, false);
    }));

    it('should dispatch loadLayerTemplateLayerNodesFailure when response is not ok', fakeAsync(() => {
      const layerTemplateId = 'layer-template-id';
      const serviceResponse: TC.ServiceResponse<TC.ListNodesResponse> = <any>{
        data: {},
        response: <any>{ ok: false, status: 400, statusText: 'BAD_REQUEST' },
      };
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'listNodes').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.loadLayerTemplateLayerNodes({ layerTemplateId }) });

      const expected = hot('-b-|', {
        b: LayersActions.loadLayerTemplateLayerNodesFailure({ error: 'BAD_REQUEST' }),
      });

      expect(effects.loadLayerTemplateLayerNodes$).toBeObservable(expected);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    }));

    it('should dispatch loadLayerTemplateLayerNodesFailure on API error', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions = actionsSubject.asObservable();

      const layerTemplateId = 'layer-template-id';
      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'listNodes').mockReturnValue(throwError('API Error'));

      let emittedAction;
      effects.loadLayerTemplateLayerNodes$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(LayersActions.loadLayerTemplateLayerNodes({ layerTemplateId }));
      tick(2000);

      expect(emittedAction).toEqual(LayersActions.loadLayerTemplateLayerNodesFailure({ error: 'API Error' }));
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    }));
  });

  describe('deleteLayerTemplate$', () => {
    it('should dispatch deleteLayerTemplateSuccess when response is ok', () => {
      const layerTemplateId = 'layer-template-id';

      const serviceResponse: TC.ServiceResponse<TC.TreeResponse> = <any>{
        data: { id: 'layer-template-id', name: 'Layer template' },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      const deleteTreeSpy = jest.spyOn(service, 'deleteTree').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.deleteLayerTemplate({ layerTemplateId }) });

      const expected = hot('-a-|', {
        a: LayersActions.deleteLayerTemplateSuccess({ deletedLayerTemplateId: layerTemplateId }),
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

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'deleteTree').mockReturnValue(of(serviceResponse));

      actions = hot('-a-|', { a: LayersActions.deleteLayerTemplate({ layerTemplateId }) });

      const expected = hot('-a-|', {
        a: LayersActions.deleteLayerTemplateFailure({ error: 'BAD_REQUEST' }),
      });

      expect(effects.deleteLayerTemplate$).toBeObservable(expected);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    });

    it('should dispatch deleteLayerTemplateFailure on API error', () => {
      const layerTemplateId = 'layer-template-id';

      const service: LayersOrganizerService = TestBed.inject(LayersOrganizerService);
      jest.spyOn(service, 'deleteTree').mockReturnValue(throwError('API Error'));

      actions = hot('-a-|', { a: LayersActions.deleteLayerTemplate({ layerTemplateId }) });

      expect(effects.deleteLayerTemplate$).toBeObservable(
        hot('-a-|', { a: LayersActions.deleteLayerTemplateFailure({ error: 'API Error' }) })
      );
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    });
  });

  describe('importLayersFromLayerTemplate$', () => {
    it('should dispatch importLayersFromLayerTemplateSuccess when all creates succeed', fakeAsync(() => {
      const layersToImport: LayerToImport[] = [
        { name: 'layer 1', metadata: { styleReferenceId: 'style-id-1' } },
        { name: 'layer 2', metadata: { styleReferenceId: 'style-id-2' } },
      ];

      const createdLayer1: Layer = { id: 'new-1', name: 'layer 1', estimateId: 'estimateId', styleId: 'style-id-1' };
      const createdLayer2: Layer = { id: 'new-2', name: 'layer 2', estimateId: 'estimateId', styleId: 'style-id-2' };

      jest.spyOn(annotationLayersService, 'create').mockImplementation((req) => {
        if (req.name === 'layer 1') return of(createdLayer1);
        return of(createdLayer2);
      });

      const actionsSubject = new ReplaySubject<any>(1);
      actions = actionsSubject.asObservable();

      let emittedAction;
      effects.importLayersFromLayerTemplate$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(LayersActions.importLayersFromLayerTemplate({ layersToImport }));
      tick(1000);

      expect(emittedAction).toEqual(
        LayersActions.importLayersFromLayerTemplateSuccess({ importedLayers: [createdLayer1, createdLayer2] })
      );
    }));

    it('should dispatch importLayersFromLayerTemplateFailure on API error', fakeAsync(() => {
      const layersToImport: LayerToImport[] = [{ name: 'layer 1', metadata: { styleReferenceId: 'style-id-1' } }];

      jest.spyOn(annotationLayersService, 'create').mockReturnValue(throwError('API Error'));

      const actionsSubject = new ReplaySubject<any>(1);
      actions = actionsSubject.asObservable();

      let emittedAction;
      effects.importLayersFromLayerTemplate$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(LayersActions.importLayersFromLayerTemplate({ layersToImport }));
      tick(2000);

      expect(emittedAction).toEqual(LayersActions.importLayersFromLayerTemplateFailure({ error: 'API Error' }));
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    }));
  });
});
