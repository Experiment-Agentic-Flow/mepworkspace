import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import {
  Layer,
  LayerNodeToCreate,
  LayerTemplate,
  LayerTemplateToCreate,
  LayerTemplateToUpdate,
  LayerToImport,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import { AnnotationLayersTemplatesService } from '../services/annotation-layers-templates.service';
import { AnnotationLayersService } from '../services/annotation-layers.service';
import * as LayersActions from './layers.actions';
import { LayersEffects } from './layers.effects';
import { LayersFacade } from './layers.facade';

describe('LayersEffects', () => {
  let actions: Observable<any>;
  let effects: LayersEffects;
  let layersFacade: LayersFacade;
  let annotationLayersService: AnnotationLayersService;
  let annotationLayersTemplatesService: AnnotationLayersTemplatesService;
  let estimatesApi: EstimatesApi;
  let toastService: MepToastService;

  const LAYERS_MOCK: Layer[] = [
    { id: 'layer-1', name: 'node-name', estimateId: 'estimateId', styleId: 'style-1' },
    { id: 'layer-2', name: 'node-name-2', estimateId: 'estimateId', styleId: 'style-2' },
  ];

  beforeEach(() => {
    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId$: of('estimateId'),
      selectedEstimateId: signal('estimateId'),
    });

    annotationLayersService = MockService(AnnotationLayersService);
    annotationLayersTemplatesService = MockService(AnnotationLayersTemplatesService);

    layersFacade = MockService(LayersFacade, {
      layers$: of(LAYERS_MOCK),
      selectedLayerId$: of('active-layer-id'),
      selectedLayerId: signal('active-layer-id'),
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
        { provide: AnnotationLayersService, useValue: annotationLayersService },
        { provide: AnnotationLayersTemplatesService, useValue: annotationLayersTemplatesService },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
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
    it('should dispatch createLayerSuccess', fakeAsync(() => {
      const createdLayer: Layer = { id: 'new-id', name: 'New Layer', estimateId: 'estimateId', styleId: 'style-1' };
      jest.spyOn(annotationLayersService, 'create').mockReturnValue(of(createdLayer));

      actions = hot('-a-|', { a: LayersActions.createLayer({ layerName: 'New Layer', styleId: 'style-1' }) });

      const expected = hot('-a-|', { a: LayersActions.createLayerSuccess({ layer: createdLayer }) });
      expect(effects.createLayer$).toBeObservable(expected);
    }));

    it('should dispatch createLayerFailure on error', fakeAsync(() => {
      jest
        .spyOn(annotationLayersService, 'create')
        .mockReturnValue(throwError(new HttpErrorResponse({ error: 'err' })));

      actions = hot('-a-|', { a: LayersActions.createLayer({ layerName: 'New Layer', styleId: 'style-1' }) });

      effects.createLayer$.subscribe((result) => expect(result.type).toEqual('[Layers] Add Layer Node Failure'));
    }));
  });

  describe('editLayer$', () => {
    it('should dispatch patchLayerSuccess', fakeAsync(() => {
      const updatedLayer: Layer = { id: 'layer-1', name: 'Updated', estimateId: 'estimateId', styleId: 'new-style' };
      jest.spyOn(annotationLayersService, 'patch').mockReturnValue(of(updatedLayer));

      actions = hot('-a-|', {
        a: LayersActions.patchLayer({ layerId: 'layer-1', layerName: 'Updated', styleId: 'new-style' }),
      });

      const expected = hot('-a-|', { a: LayersActions.patchLayerSuccess({ layer: updatedLayer }) });
      expect(effects.editLayer$).toBeObservable(expected);
    }));

    it('should dispatch patchLayerFailure on error', fakeAsync(() => {
      jest.spyOn(annotationLayersService, 'patch').mockReturnValue(throwError('failed'));

      actions = hot('-a-|', {
        a: LayersActions.patchLayer({ layerId: 'layer-1', layerName: 'Updated', styleId: 'new-style' }),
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

      actionsSubject.next(LayersActions.patchLayer({ layerId: 'layer-1', layerName: 'Updated', styleId: undefined }));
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

  describe('bulkUpdateLayerStyles$', () => {
    it('should dispatch bulkUpdateLayerStylesSuccess', fakeAsync(() => {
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
      layerEffects.bulkUpdateLayerStyles$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(LayersActions.bulkUpdateLayerStyles({ stylesMap }));
      tick(1000);

      expect(emittedAction).toEqual(
        LayersActions.bulkUpdateLayerStylesSuccess({ layers: [updatedLayer1, updatedLayer2] })
      );
    }));

    it('should dispatch bulkUpdateLayerStylesSuccess with empty when no matching layers', fakeAsync(() => {
      const stylesMap = { 'non-existent-style': 'new-style' };

      actions = hot('a', { a: LayersActions.bulkUpdateLayerStyles({ stylesMap }) });

      const layerEffects = TestBed.inject(LayersEffects);
      expect(layerEffects.bulkUpdateLayerStyles$).toBeObservable(
        hot('a', { a: LayersActions.bulkUpdateLayerStylesSuccess({ layers: [] }) })
      );
    }));

    it('should dispatch bulkUpdateLayerStylesFailure on error', fakeAsync(() => {
      const stylesMap = { 'style-1': 'new-style-1' };
      const error = new Error('failure');
      jest.spyOn(annotationLayersService, 'patch').mockReturnValue(throwError(error));

      const actionsSubject = new ReplaySubject<any>(1);
      actions = actionsSubject.asObservable();

      let emittedAction;
      const layerEffects = TestBed.inject(LayersEffects);
      layerEffects.bulkUpdateLayerStyles$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(LayersActions.bulkUpdateLayerStyles({ stylesMap }));
      tick(2000);

      expect(emittedAction).toEqual(LayersActions.bulkUpdateLayerStylesFailure({ error }));
    }));
  });

  // --- Layer Template effects (via AnnotationLayersTemplatesService) ---

  describe('loadLayerTemplates$', () => {
    it('should dispatch loadLayerTemplatesSuccess when response is ok', fakeAsync(() => {
      const layerTemplate: LayerTemplate = {
        id: 'layer template id',
        name: 'Layer template',
        description: 'description',
        industries: ['Mechanical', 'Electrical'],
        layers: undefined,
      };

      const serviceSpy = jest
        .spyOn(annotationLayersTemplatesService, 'getLayersTemplates')
        .mockReturnValue(of([layerTemplate]));

      actions = hot('-a-|', { a: LayersActions.loadLayerTemplates() });

      const expected = hot('-a-|', {
        a: LayersActions.loadLayerTemplatesSuccess({ layerTemplates: [layerTemplate] }),
      });

      expect(effects.loadLayerTemplates$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch loadLayerTemplatesFailure on API error', fakeAsync(() => {
      const error = new Error('something wrong');
      jest.spyOn(annotationLayersTemplatesService, 'getLayersTemplates').mockReturnValue(throwError(() => error));

      actions = hot('-a-|', { a: LayersActions.loadLayerTemplates() });

      const expected = hot('-a-|', {
        a: LayersActions.loadLayerTemplatesFailure({ error }),
      });

      expect(effects.loadLayerTemplates$).toBeObservable(expected);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    }));
  });

  describe('createLayerTemplate$', () => {
    it('should dispatch createLayerTemplateSuccess when response is ok', fakeAsync(() => {
      const templateLayerNodesToCreate: LayerNodeToCreate[] = [
        { name: 'layer 1', metadata: { styleReferenceId: 'style-id-1' } },
        { name: 'layer 2', metadata: { styleReferenceId: 'style-id-2' } },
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

      const serviceSpy = jest.spyOn(annotationLayersTemplatesService, 'create').mockReturnValue(of(layerTemplate));

      actions = hot('a', { a: LayersActions.createLayerTemplate({ layerTemplateToCreate }) });

      const expected = hot('(b)', {
        b: LayersActions.createLayerTemplateSuccess({ layerTemplate }),
      });

      expect(effects.createLayerTemplate$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch createLayerTemplateFailure on API error', fakeAsync(() => {
      const error = new Error('BAD_REQUEST');
      jest.spyOn(annotationLayersTemplatesService, 'create').mockReturnValue(throwError(() => error));

      const layerTemplateToCreate: LayerTemplateToCreate = {
        name: 'Layer template',
        layers: [],
        metadata: { description: 'description', industries: ['Mechanical', 'Electrical'] },
      };
      actions = hot('-a-|', { a: LayersActions.createLayerTemplate({ layerTemplateToCreate }) });

      const expected = hot('-a-|', {
        a: LayersActions.createLayerTemplateFailure({ error }),
      });

      expect(effects.createLayerTemplate$).toBeObservable(expected);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    }));
  });

  describe('updateLayerTemplate$', () => {
    it('should dispatch updateLayerTemplateSuccess when response is ok', fakeAsync(() => {
      const layerTemplateToUpdate: LayerTemplateToUpdate = {
        id: 'layer template id',
        name: 'Layer template',
        metadata: { description: 'description', industries: ['Mechanical', 'Electrical'] },
        layers: [
          { id: 'layer-id-1', name: 'layer 1', metadata: { styleReferenceId: 'style-id-1' } },
          {
            id: 'layer-id-2',
            name: 'layer 2',
            metadata: { styleReferenceId: 'style-id-2' },
            deleted: true,
          },
          { id: 'layer-id-3', name: 'layer 3', metadata: {} },
          { name: 'layer 4', metadata: { styleReferenceId: 'style-id-2' } } as LayerNodeToCreate,
        ],
      };
      const layerTemplate: LayerTemplate = {
        id: 'layer template id',
        name: 'Layer template',
        description: 'description',
        industries: ['Mechanical', 'Electrical'],
        layers: [
          { id: 'layer-1', name: 'layer 1', estimateId: undefined, styleId: 'style-id-1' },
          { id: 'layer-2', name: 'layer 2', estimateId: undefined, styleId: 'style-id-2' },
        ],
      };

      jest.spyOn(annotationLayersTemplatesService, 'patch').mockReturnValue(of(layerTemplate));

      actions = hot('a', { a: LayersActions.updateLayerTemplate({ layerTemplateToUpdate }) });

      const expected = hot('(b)', {
        b: LayersActions.updateLayerTemplateSuccess({ layerTemplate }),
      });

      expect(effects.updateLayerTemplate$).toBeObservable(expected);
      expect(annotationLayersTemplatesService.patch).toHaveBeenCalledWith(layerTemplateToUpdate.id, {
        name: layerTemplateToUpdate.name,
        description: layerTemplateToUpdate.metadata.description,
        industries: layerTemplateToUpdate.metadata.industries,
        layers: [
          { id: 'layer-id-1', name: 'layer 1', styleId: 'style-id-1', deleted: null },
          { id: 'layer-id-2', name: 'layer 2', styleId: 'style-id-2', deleted: true },
          { id: 'layer-id-3', name: 'layer 3', styleId: null, deleted: null },
          { id: undefined, name: 'layer 4', styleId: 'style-id-2', deleted: null },
        ],
      });
    }));

    it('should dispatch updateLayerTemplateFailure on API error', fakeAsync(() => {
      const layerTemplateToUpdate: LayerTemplateToUpdate = {
        id: 'layer template id',
        name: 'Layer template',
        metadata: { description: 'description', industries: ['Mechanical', 'Electrical'] },
        layers: [],
      };

      const error = new Error('BAD_REQUEST');
      jest.spyOn(annotationLayersTemplatesService, 'patch').mockReturnValue(throwError(() => error));

      actions = hot('-a-|', { a: LayersActions.updateLayerTemplate({ layerTemplateToUpdate }) });

      const expected = hot('-b-|', { b: LayersActions.updateLayerTemplateFailure({ error }) });

      expect(effects.updateLayerTemplate$).toBeObservable(expected);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    }));
  });

  describe('loadLayersForLayerTemplate$', () => {
    it('should dispatch loadLayersForLayerTemplateSuccess when response is ok', fakeAsync(() => {
      const layerTemplateId = 'layer-template-id';

      const layers: Layer[] = [{ id: 'layerId-1', name: 'layer 1', estimateId: '', styleId: 'styleReferenceId_1' }];

      jest.spyOn(annotationLayersTemplatesService, 'getLayersForLayerTemplate').mockReturnValue(of(layers));

      actions = hot('-a-|', { a: LayersActions.loadLayersForLayerTemplate({ layerTemplateId }) });

      const expected = hot('-b-|', {
        b: LayersActions.loadLayersForLayerTemplateSuccess({ layerTemplateId, layers: layers }),
      });

      expect(effects.loadLayersForLayerTemplate$).toBeObservable(expected);
      expect(annotationLayersTemplatesService.getLayersForLayerTemplate).toHaveBeenCalledWith(layerTemplateId);
    }));

    it('should dispatch loadLayersForLayerTemplateFailure on API error', fakeAsync(() => {
      const layerTemplateId = 'layer-template-id';
      const error = new Error('BAD_REQUEST');
      jest
        .spyOn(annotationLayersTemplatesService, 'getLayersForLayerTemplate')
        .mockReturnValue(throwError(() => error));

      actions = hot('-a-|', { a: LayersActions.loadLayersForLayerTemplate({ layerTemplateId }) });

      const expected = hot('-b-|', {
        b: LayersActions.loadLayersForLayerTemplateFailure({ error }),
      });

      expect(effects.loadLayersForLayerTemplate$).toBeObservable(expected);
      expect(toastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    }));
  });

  describe('deleteLayerTemplate$', () => {
    it('should dispatch deleteLayerTemplateSuccess when response is ok', () => {
      jest.spyOn(annotationLayersTemplatesService, 'delete').mockReturnValue(of(null));

      const layerTemplateId = 'layer-template-id';
      actions = hot('-a-|', { a: LayersActions.deleteLayerTemplate({ layerTemplateId }) });

      const expected = hot('-a-|', {
        a: LayersActions.deleteLayerTemplateSuccess({ deletedLayerTemplateId: layerTemplateId }),
      });

      expect(effects.deleteLayerTemplate$).toBeObservable(expected);
      expect(annotationLayersTemplatesService.delete).toHaveBeenCalledTimes(1);
    });

    it('should dispatch deleteLayerTemplateFailure on API error', () => {
      const layerTemplateId = 'layer-template-id';

      const error = new Error('BAD_REQUEST');
      jest.spyOn(annotationLayersTemplatesService, 'delete').mockReturnValue(throwError(() => error));

      actions = hot('-a-|', { a: LayersActions.deleteLayerTemplate({ layerTemplateId }) });

      const expected = hot('-a-|', {
        a: LayersActions.deleteLayerTemplateFailure({ error }),
      });

      expect(effects.deleteLayerTemplate$).toBeObservable(expected);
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
