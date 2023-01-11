import { layersQuery } from './layers.selectors';
import { LayerTreeResponse } from '../models/layerTreeResponse';
import { LayerMetadata, LayerNode } from '../models/layerNode';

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
        customerForestId: 'customer_forest',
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
        createLayerPopupVisible: false,
        manageLayersVisible: false,
        isLayerSaveInProgress: false,
        isLayerDeleteInProgress: false,
        selectedLayerId: null,
        activeLayerId: null,
      },
    };
  });

  describe('Layers Selectors', () => {
    it('getCurrentForestId() should return the current customer forest id', () => {
      const result = layersQuery.getCurrentForestId(storeState);
      expect(result).toEqual('customer_forest');
    });

    it('getCurrentTreeId() should return the current estiamte tree id', () => {
      const result = layersQuery.getCurrentTreeId(storeState);
      expect(result).toEqual('customer_tree');
    });

    it('getCurrentTree() should return the current estiamte tree id', () => {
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

    it('getAllSortedLayers() should return list of layers(including deleted) in state', () => {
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
    });

    it('isPopupVisible() should return current state of create layer popup dialog', () => {
      const result = layersQuery.isPopupVisible(storeState);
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
  });
});
