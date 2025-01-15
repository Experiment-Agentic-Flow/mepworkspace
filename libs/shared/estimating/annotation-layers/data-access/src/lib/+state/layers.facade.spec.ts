import { TestBed } from '@angular/core/testing';
import {
  LayerMetadata,
  LayerNode,
  LayerTemplate,
  LayerTemplateToCreate,
  LayerTemplateToUpdate,
  LayerToImport,
  LayerTreeResponse,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as LayersActions from './layers.actions';
import { LayersFacade } from './layers.facade';
import { LayersPartialState, LayersState } from './layers.reducer';
import { layersQuery } from './layers.selectors';

describe('LayersFacade', () => {
  const initialState: LayersState = {
    customerLayerForestId: 'customer_forest',
    estimateTreeId: 'customer_tree',
    currentTree: <LayerTreeResponse>{
      forestId: 'f-id',
      name: 'tree-name',
    },
    layers: <LayerNode[]>[
      <LayerNode>{
        forestId: 'f-id',
        treeId: 't-id',
        nodeName: 'node-1',
        metadata: <LayerMetadata>{
          styleReferenceId: 'style-ref-id',
        },
      },
    ],
    treeLoaded: true,
    nodesLoaded: true,
    isCreateOrEditLayerPopupVisible: false,
    isLayerSaveInProgress: false,
    manageLayersVisible: false,
    isLayerDeleteInProgress: false,
    selectedLayerId: null,
    activeLayerId: null,
    customerLayerTemplateForestId: null,
    layerTemplates: [],
    isSaveTemplateDialogOpen: false,
    isImportLayerTemplatePopupVisible: false,
  };
  let store: MockStore<LayersPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LayersFacade, provideMockStore({ initialState })],
    });

    store = TestBed.inject(Store) as MockStore<LayersPartialState>;
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const subject = TestBed.inject(LayersFacade);
    expect(subject).toBeTruthy();
  });

  describe('createLayer', () => {
    it('should dispatch a addLayerNode action with layer and style id', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.createLayer('layer-name', 'style-id');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        LayersActions.addLayerNode({ layerName: 'layer-name', styleId: 'style-id' })
      );
    });
  });

  describe('toggleCreateLayerDialog ', () => {
    it('should dispatch a toggleCreateLayerDialog action with layer and style id', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.toggleCreateLayerDialog(false);

      expect(mockStore.dispatch).toHaveBeenCalledWith(LayersActions.toggleCreateLayerDialog({ state: false }));
    });
  });

  describe('resetActiveLayer', () => {
    it('should dispatch the action resetActiveLayer', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch');

      const action = LayersActions.resetActiveLayer();
      const subject = TestBed.inject(LayersFacade);
      subject.resetActiveLayer();
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('toggleManageLayerSlider', () => {
    it('should dispatch a toggleManageLayerSlider action with layer and style id', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.toggleManageLayerSlider(false);

      expect(mockStore.dispatch).toHaveBeenCalledWith(LayersActions.toggleManageLayerSlider({ state: false }));
    });
  });

  describe('setSelectedLayer', () => {
    it('should dispatch a setSelectedLayer action with layer id', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(LayersFacade);
      const layerId = 'layer-id-1';

      subject.setSelectedLayer(layerId);

      expect(mockStore.dispatch).toHaveBeenCalledWith(LayersActions.setSelectedLayer({ layerId }));
    });
  });

  describe('clearSelectedLayer', () => {
    it('should dispatch a clearSelectedLayer action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.clearSelectedLayer();

      expect(mockStore.dispatch).toHaveBeenCalledWith(LayersActions.clearSelectelayer());
    });
  });

  describe('deleteLayer', () => {
    it('should dispatch a deleteLayer action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.deleteLayer();

      expect(mockStore.dispatch).toHaveBeenCalledWith(LayersActions.deleteLayer());
    });
  });

  describe('editLayer', () => {
    it('should dispatch a editLayerNode action', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.editLayer('layer-id', 'layer-name', 'style-id');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        LayersActions.editLayerNode({ layerId: 'layer-id', layerName: 'layer-name', styleId: 'style-id' })
      );
    });
  });

  describe('setActiveLayer', () => {
    it('should dispatch the action setActiveLayer', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch');

      const action = LayersActions.setActiveLayer({ layerId: 'test' });
      const subject = TestBed.inject(LayersFacade);
      subject.setActiveLayer('test');
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('layers$', () => {
    it('should provide all the layers from state', () => {
      const mockLayers = [
        <LayerNode>{
          forestId: 'f-id',
          treeId: 't-id',
          nodeName: 'node-1',
          metadata: <LayerMetadata>{
            styleReferenceId: 'style-ref-id',
          },
        },
      ];
      const store = TestBed.inject(MockStore);
      store.overrideSelector(layersQuery.getAllSortedLayers, mockLayers);

      const subject = TestBed.inject(LayersFacade);

      const emits = [];
      subject.layers$.subscribe((id) => emits.push(id));
      expect(emits[0]).toEqual(mockLayers);
    });
  });

  describe('setLayerStyle', () => {
    it('should dispatch a setLayerStyle action with layer name, layer id and style id', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(LayersFacade);

      subject.setLayerStyle('layer-name', 'layer-id', 'style-id');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        LayersActions.setLayerStyle({ layerName: 'layer-name', layerId: 'layer-id', styleId: 'style-id' })
      );
    });
  });

  describe('layerTemplates$', () => {
    it('should provide all the layer templates from state', () => {
      const mockLayerTemplates = [
        <LayerTemplate>{
          name: 'Layer template',
        },
      ];
      const store = TestBed.inject(MockStore);
      store.overrideSelector(layersQuery.getLayerTemplates, mockLayerTemplates);

      const subject = TestBed.inject(LayersFacade);

      const emits = [];
      subject.layerTemplates$.subscribe((id) => emits.push(id));
      expect(emits[0]).toEqual(mockLayerTemplates);
    });
  });

  describe('toggleSaveLayerTemplateDialog', () => {
    it('should dispatch the action toggleSaveLayerTemplateDialog', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch');
      const action = LayersActions.toggleSaveLayerTemplateDialog();

      const subject = TestBed.inject(LayersFacade);
      subject.toggleSaveLayerTemplateDialog();

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('createLayerTemplate', () => {
    it('should dispatch the action createLayerTemplate', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch');

      const layerTemplate = <LayerTemplateToCreate>{ name: 'Layer template' };
      const action = LayersActions.createLayerTemplate({ layerTemplateToCreate: layerTemplate });

      const subject = TestBed.inject(LayersFacade);
      subject.createLayerTemplate(layerTemplate);

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('updateLayerTemplate', () => {
    it('should dispatch the action updateLayerTemplate', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch');

      const layerTemplateToUpdate = { name: 'Layer template' } as LayerTemplateToUpdate;
      const action = LayersActions.updateLayerTemplate({ layerTemplateToUpdate });

      const subject = TestBed.inject(LayersFacade);
      subject.updateLayerTemplate(layerTemplateToUpdate);

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('loadLayerTemplateLayerNodes', () => {
    it('should dispatch the action loadLayerTemplateLayerNodes', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch');

      const layerTemplateId = 'layer-template-id';
      const action = LayersActions.loadLayerTemplateLayerNodes({ layerTemplateId });

      const subject = TestBed.inject(LayersFacade);
      subject.loadLayerTemplateLayerNodes(layerTemplateId);

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('deleteLayerTemplate', () => {
    it('should dispatch the action deleteLayerTemplate', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch');

      const layerTemplateId = 'layer-template-id';
      const action = LayersActions.deleteLayerTemplate({ layerTemplateId });

      const subject = TestBed.inject(LayersFacade);
      subject.deleteLayerTemplate(layerTemplateId);

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('toggleImportLayerTemplateDialog', () => {
    it('should dispatch the action toggleImportLayerTemplateDialog', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch');
      const action = LayersActions.toggleImportLayerTemplateDialog();

      const subject = TestBed.inject(LayersFacade);
      subject.toggleImportLayerTemplateDialog();

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('importLayerTemplate', () => {
    it('should dispatch the action importLayerTemplate', () => {
      const mockStore = TestBed.inject(Store);
      jest.spyOn(mockStore, 'dispatch');

      const layersToImport: LayerToImport[] = [{ name: 'Layer template', metadata: { styleReferenceId: 'style-id' } }];
      const action = LayersActions.importLayersFromLayerTemplate({ layersToImport });

      const subject = TestBed.inject(LayersFacade);
      subject.importLayersFromLayerTemplate(layersToImport);

      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });
});
