import { Layer, LayerTemplate, LayerTreeResponse } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { layersQuery } from './layers.selectors';

describe('Layers Selectors', () => {
  let storeState;
  const defaultLayer: Layer = {
    id: 'default',
    name: 'Default',
    estimateId: null,
    styleId: null,
  };

  beforeEach(() => {
    storeState = {
      layers: {
        id: 'test-id',
        customerLayerForestId: 'customer_layer_forest',
        estimateTreeId: 'customer_layer_tree',
        currentTree: <LayerTreeResponse>{
          forestId: 'f-id',
          name: 'tree-name',
        },
        layers: <Layer[]>[
          {
            id: 'layer-1',
            name: 'Bravo',
            estimateId: 'est-1',
            styleId: 'style-ref-id',
          },
          {
            id: 'layer-2',
            name: 'Alpha',
            estimateId: 'est-1',
            styleId: 'style-ref-id-2',
          },
          {
            id: 'layer-3',
            name: 'Charlie',
            estimateId: 'est-1',
            styleId: 'style-ref-id-3',
          },
        ],
        treeLoaded: true,
        nodesLoaded: true,
        isCreateOrEditLayerPopupVisible: false,
        manageLayersVisible: false,
        isLayerSaveInProgress: false,
        isLayerDeleteInProgress: false,
        selectedLayerId: null,
        activeLayerName: null,
        customerLayerTemplateForestId: 'customer_layer_template_forest',
        layerTemplates: <LayerTemplate[]>[{ name: 'Layer Template 1' }, { name: 'Layer Template 2' }],
        isSaveTemplateDialogOpen: false,
        isImportLayerTemplatePopupVisible: false,
        isLayerTemplateSaveInProgress: false,
      },
    };
  });

  describe('Layers Selectors', () => {
    it('getCurrentForestId() should return the current customer forest id for layers', () => {
      const result = layersQuery.getCurrentForestId(storeState);
      expect(result).toEqual('customer_layer_forest');
    });

    it('getCurrentTreeId() should return the current tree id for layers', () => {
      const result = layersQuery.getCurrentTreeId(storeState);
      expect(result).toEqual('customer_layer_tree');
    });

    it('getCurrentTree() should return the current estimate tree id', () => {
      const result = layersQuery.getCurrentTree(storeState);
      const expected = <LayerTreeResponse>{
        forestId: 'f-id',
        name: 'tree-name',
      };
      expect(result).toEqual(expected);
    });

    it('getActiveLayers() should return all sorted layers', () => {
      const result = layersQuery.getActiveLayers(storeState);
      expect(result).toEqual([
        { id: 'layer-2', name: 'Alpha', estimateId: 'est-1', styleId: 'style-ref-id-2' },
        { id: 'layer-1', name: 'Bravo', estimateId: 'est-1', styleId: 'style-ref-id' },
        { id: 'layer-3', name: 'Charlie', estimateId: 'est-1', styleId: 'style-ref-id-3' },
      ]);
    });

    it('getAllSortedLayers() should sort layers correctly by name', () => {
      const result = layersQuery.getAllSortedLayers(storeState);
      expect(result).toEqual([
        { id: 'layer-2', name: 'Alpha', estimateId: 'est-1', styleId: 'style-ref-id-2' },
        { id: 'layer-1', name: 'Bravo', estimateId: 'est-1', styleId: 'style-ref-id' },
        { id: 'layer-3', name: 'Charlie', estimateId: 'est-1', styleId: 'style-ref-id-3' },
      ]);
    });

    it('getAllSortedLayers() should handle layers with empty names', () => {
      const emptyNameState = {
        ...storeState,
        layers: {
          ...storeState.layers,
          layers: [
            { id: 'layer-1', name: '', estimateId: 'est-1', styleId: 'style-1' },
            { id: 'layer-2', name: '', estimateId: 'est-1', styleId: 'style-2' },
          ],
        },
      };

      const result = layersQuery.getAllSortedLayers(emptyNameState);
      expect(result.length).toBe(2);
    });

    it('getAllSortedLayers() should sort layers with same names stably', () => {
      const sameNameState = {
        ...storeState,
        layers: {
          ...storeState.layers,
          layers: [
            { id: 'layer-1', name: 'same-name', estimateId: 'est-1', styleId: 'style-1' },
            { id: 'layer-2', name: 'same-name', estimateId: 'est-1', styleId: 'style-2' },
          ],
        },
      };

      const result = layersQuery.getAllSortedLayers(sameNameState);
      expect(result.length).toBe(2);
      expect(result[0].name).toBe('same-name');
      expect(result[1].name).toBe('same-name');
    });

    it('isCreateOrEditLayerPopupVisible() should return current state of create layer popup dialog', () => {
      const result = layersQuery.isCreateOrEditLayerPopupVisible(storeState);
      expect(result).toEqual(false);
    });

    it('isManageLayersVisible() should return current state of manage layers slider', () => {
      const result = layersQuery.isManageLayersVisible(storeState);
      expect(result).toEqual(false);
    });

    it('isLayerSaveInProgress() should return current state layer save', () => {
      const result = layersQuery.isLayerSaveInProgress(storeState);
      expect(result).toEqual(false);
    });

    it('isBusy() should return current state of busy', () => {
      const result = layersQuery.isBusy(storeState);
      expect(result).toBeFalsy();
    });

    it('selectedLayerId should return current selectedLayerId', () => {
      const result = layersQuery.getSelectedLayerId(storeState);
      expect(result).toBeNull();
    });

    it('IsDisableDeleteOrEdit should return true when selectedLayerId is default', () => {
      const currentStoreState = <any>{
        layers: {
          selectedLayerId: 'default',
        },
      };
      const result = layersQuery.IsDisableDeleteOrEdit(currentStoreState);
      expect(result).toBeTruthy();
    });

    it('IsDisableDeleteOrEdit should return false when selectedLayerId is a real id', () => {
      const currentStoreState = <any>{
        layers: {
          selectedLayerId: 'some-layer-id',
        },
      };
      const result = layersQuery.IsDisableDeleteOrEdit(currentStoreState);
      expect(result).toBeFalsy();
    });

    it('getActiveLayerId() should return the active layer id', () => {
      storeState = {
        layers: {
          layers: [{ id: 'layer-1', name: 'Test Layer', estimateId: 'est-1', styleId: null }],
          activeLayerName: 'Test Layer',
        },
      };
      const result = layersQuery.getActiveLayerId(storeState);
      expect(result).toEqual('layer-1');
    });

    it('getActiveLayer() should return the default layer object when no activeLayerName matches', () => {
      storeState = {
        layers: {
          layers: [defaultLayer],
          activeLayerName: null,
        },
      };
      const result = layersQuery.getActiveLayer(storeState);
      expect(result).toEqual(defaultLayer);
    });

    it('getActiveLayer() should return null when no layers are present', () => {
      storeState = {
        layers: {
          layers: [],
          activeLayerName: 'Default',
        },
      };
      const result = layersQuery.getActiveLayer(storeState);
      expect(result).toEqual(null);
    });

    it('getActiveLayer() should return the layer matching the activeLayerName', () => {
      const targetLayer: Layer = { id: 'layer-2', name: 'Alpha', estimateId: 'est-1', styleId: 'style-1' };
      storeState = {
        layers: {
          layers: [defaultLayer, targetLayer],
          activeLayerName: 'Alpha',
        },
      };
      const result = layersQuery.getActiveLayer(storeState);
      expect(result).toEqual(targetLayer);
    });

    it('getLayerTemplatesForestId() should return the current customer forest id for layer templates', () => {
      const result = layersQuery.getLayerTemplatesForestId(storeState);
      expect(result).toEqual('customer_layer_template_forest');
    });

    it('getLayerTemplates() should return the layer templates', () => {
      const result = layersQuery.getLayerTemplates(storeState);
      expect(result.length).toBe(2);
      expect(result[0].name).toBe('Layer Template 1');
      expect(result[1].name).toBe('Layer Template 2');
    });

    it('getCreateEditLayerTemplateDialogOpenState() should return the current opening state for create/edit layer template dialog', () => {
      const result = layersQuery.getIsSaveTemplateDialogOpen(storeState);
      expect(result).toBeFalse();
    });

    it('isImportLayerTemplatePopupVisible() should return the current opening state for import layer template dialog', () => {
      const result = layersQuery.isImportLayerTemplatePopupVisible(storeState);
      expect(result).toBeFalse();
    });

    it('getIsLayerTemplateSaveInProgress() should return the current state of layer template save', () => {
      const result = layersQuery.getIsLayerTemplateSaveInProgress(storeState);
      expect(result).toBeFalse();
    });
  });
});
