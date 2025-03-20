import {
  LayerMetadata,
  LayerNode,
  LayerTemplate,
  LayerTreeResponse,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { layersQuery } from './layers.selectors';

describe('Layers Selectors', () => {
  let storeState;
  const defaultLayerNode: LayerNode = {
    id: 'default',
    nodeName: 'Default',
    metadata: { styleReferenceId: null },
    treeId: null,
    forestId: null,
    deleted: false,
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
        layers: <LayerNode[]>[
          <LayerNode>{
            forestId: 'f-id',
            treeId: 't-id',
            nodeName: 'node-1',
            metadata: <LayerMetadata>{
              styleReferenceId: 'style-ref-id',
            },
            deleted: false,
          },
          <LayerNode>{
            forestId: 'f-id-2',
            treeId: 't-id',
            nodeName: 'node-1',
            metadata: <LayerMetadata>{
              styleReferenceId: 'style-ref-id',
            },
            deleted: true,
          },
          <LayerNode>{
            forestId: 'f-id-3',
            treeId: 't-id3',
            nodeName: '',
            metadata: <LayerMetadata>{
              styleReferenceId: 'style-ref-id3',
            },
            deleted: true,
          },
        ],
        treeLoaded: true,
        nodesLoaded: true,
        isCreateOrEditLayerPopupVisible: false,
        manageLayersVisible: false,
        isLayerSaveInProgress: false,
        isLayerDeleteInProgress: false,
        selectedLayerId: null,
        activeLayerId: null,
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

    it('getLayers() should return list of layers available in state', () => {
      const result = layersQuery.getActiveLayers(storeState);
      const expected = <LayerNode[]>[
        <LayerNode>{
          forestId: 'f-id',
          treeId: 't-id',
          nodeName: 'node-1',
          metadata: <LayerMetadata>{
            styleReferenceId: 'style-ref-id',
          },
          deleted: false,
        },
      ];
      expect(result).toEqual(expected);
    });

    it('getAllSortedLayers() should sort layers correctly', () => {
      const result = layersQuery.getAllSortedLayers(storeState);

      const expected = <LayerNode[]>[
        <LayerNode>{
          forestId: 'f-id',
          treeId: 't-id',
          nodeName: 'node-1',
          metadata: <LayerMetadata>{
            styleReferenceId: 'style-ref-id',
          },
          deleted: false,
        },
        <LayerNode>{
          forestId: 'f-id-2',
          treeId: 't-id',
          nodeName: 'node-1',
          metadata: <LayerMetadata>{
            styleReferenceId: 'style-ref-id',
          },
          deleted: true,
        },
        <LayerNode>{
          forestId: 'f-id-3',
          treeId: 't-id3',
          nodeName: '',
          metadata: <LayerMetadata>{
            styleReferenceId: 'style-ref-id3',
          },
          deleted: true,
        },
      ];
      expect(result).toEqual(expected);

      // Test case for all layers with empty nodeNames
      const emptyNameLayers = {
        ...storeState,
        layers: {
          ...storeState.layers,
          layers: [
            <LayerNode>{
              forestId: 'f-id',
              treeId: 't-id',
              nodeName: '',
              metadata: <LayerMetadata>{ styleReferenceId: 'style-ref-id' },
              deleted: false,
            },
            <LayerNode>{
              forestId: 'f-id-2',
              treeId: 't-id',
              nodeName: '',
              metadata: <LayerMetadata>{ styleReferenceId: 'style-ref-id' },
              deleted: true,
            },
            <LayerNode>{
              forestId: 'f-id-3',
              treeId: 't-id3',
              nodeName: '',
              metadata: <LayerMetadata>{ styleReferenceId: 'style-ref-id3' },
              deleted: true,
            },
          ],
        },
      };

      const emptyNameResult = layersQuery.getAllSortedLayers(emptyNameLayers);
      expect(emptyNameResult).toEqual([
        {
          forestId: 'f-id',
          treeId: 't-id',
          nodeName: '',
          metadata: { styleReferenceId: 'style-ref-id' },
          deleted: false,
        },
        {
          forestId: 'f-id-2',
          treeId: 't-id',
          nodeName: '',
          metadata: { styleReferenceId: 'style-ref-id' },
          deleted: true,
        },
        {
          forestId: 'f-id-3',
          treeId: 't-id3',
          nodeName: '',
          metadata: { styleReferenceId: 'style-ref-id3' },
          deleted: true,
        },
      ]);

      // Test case for all layers with same nodeName
      const sameNameLayers = {
        ...storeState,
        layers: {
          ...storeState.layers,
          layers: [
            <LayerNode>{
              forestId: 'f-id',
              treeId: 't-id',
              nodeName: 'same-name',
              metadata: <LayerMetadata>{ styleReferenceId: 'style-ref-id' },
              deleted: false,
            },
            <LayerNode>{
              forestId: 'f-id-2',
              treeId: 't-id',
              nodeName: 'same-name',
              metadata: <LayerMetadata>{ styleReferenceId: 'style-ref-id' },
              deleted: true,
            },
            <LayerNode>{
              forestId: 'f-id-3',
              treeId: 't-id3',
              nodeName: 'same-name',
              metadata: <LayerMetadata>{ styleReferenceId: 'style-ref-id3' },
              deleted: true,
            },
          ],
        },
      };

      const sameNameResult = layersQuery.getAllSortedLayers(sameNameLayers);
      expect(sameNameResult).toEqual([
        {
          forestId: 'f-id',
          treeId: 't-id',
          nodeName: 'same-name',
          metadata: { styleReferenceId: 'style-ref-id' },
          deleted: false,
        },
        {
          forestId: 'f-id-2',
          treeId: 't-id',
          nodeName: 'same-name',
          metadata: { styleReferenceId: 'style-ref-id' },
          deleted: true,
        },
        {
          forestId: 'f-id-3',
          treeId: 't-id3',
          nodeName: 'same-name',
          metadata: { styleReferenceId: 'style-ref-id3' },
          deleted: true,
        },
      ]);

      // Test case for mixed nodeNames
      const mixedNameLayers = {
        ...storeState,
        layers: {
          ...storeState.layers,
          layers: [
            <LayerNode>{
              forestId: 'f-id',
              treeId: 't-id',
              nodeName: 'alpha',
              metadata: <LayerMetadata>{ styleReferenceId: 'style-ref-id' },
              deleted: false,
            },
            <LayerNode>{
              forestId: 'f-id-2',
              treeId: 't-id',
              nodeName: 'beta',
              metadata: <LayerMetadata>{ styleReferenceId: 'style-ref-id' },
              deleted: true,
            },
            <LayerNode>{
              forestId: 'f-id-3',
              treeId: 't-id3',
              nodeName: '',
              metadata: <LayerMetadata>{ styleReferenceId: 'style-ref-id3' },
              deleted: true,
            },
          ],
        },
      };

      const mixedNameResult = layersQuery.getAllSortedLayers(mixedNameLayers);
      expect(mixedNameResult).toEqual([
        {
          forestId: 'f-id',
          treeId: 't-id',
          nodeName: 'alpha',
          metadata: { styleReferenceId: 'style-ref-id' },
          deleted: false,
        },
        {
          forestId: 'f-id-2',
          treeId: 't-id',
          nodeName: 'beta',
          metadata: { styleReferenceId: 'style-ref-id' },
          deleted: true,
        },
        {
          forestId: 'f-id-3',
          treeId: 't-id3',
          nodeName: '',
          metadata: { styleReferenceId: 'style-ref-id3' },
          deleted: true,
        },
      ]);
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

    it('IsDisableDeleteOrEdit should return false', () => {
      const currentStoreState = <any>{
        layers: {
          selectedLayerId: 'default',
        },
      };
      const result = layersQuery.IsDisableDeleteOrEdit(currentStoreState);
      expect(result).toBeTruthy();
    });

    it('IsDisableDeleteOrEdit should return true', () => {
      const currentStoreState = <any>{
        layers: {
          selectedLayerId: 'some-layer-id',
        },
      };
      const result = layersQuery.IsDisableDeleteOrEdit(currentStoreState);
      expect(result).toBeFalsy();
    });

    it('getActiveLayerId() should return the selected layer id', () => {
      storeState = {
        layers: {
          layers: [storeState.layers],
          activeLayerId: 'test-id',
        },
      };
      const result = layersQuery.getActiveLayerId(storeState);
      expect(result).toEqual('test-id');
    });

    it('getActiveLayer() should return the default layer object', () => {
      const mockLayer: LayerNode = {
        id: 'default',
        nodeName: 'Default',
        metadata: { styleReferenceId: null },
        treeId: null,
        forestId: null,
        deleted: false,
      };
      storeState = {
        layers: {
          layers: [mockLayer],
        },
      };
      const result = layersQuery.getActiveLayer(storeState);
      expect(result).toEqual(defaultLayerNode);
    });

    it('getActiveLayer() should return null when no layers are present', () => {
      storeState = {
        layers: {
          layers: [],
          activeLayerId: 'default',
        },
      };
      const result = layersQuery.getActiveLayer(storeState);
      expect(result).toEqual(null);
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
