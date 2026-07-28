import { fakeAsync } from '@angular/core/testing';
import {
  Layer,
  LayerNode,
  LayerTemplate,
  LayerTemplateToCreate,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import * as LayersActions from './layers.actions';
import { LayersState, initialState, reducer } from './layers.reducer';

describe('Layers Reducer', () => {
  beforeEach(() => {});

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = reducer(initialState, action);
      expect(result).toBe(initialState);
    });
  });

  it('should reset progress and popups on init', () => {
    const action = LayersActions.layersEffectsInit();
    const state = {
      isCreateOrEditLayerPopupVisible: true,
      manageLayersVisible: true,
      isLayerSaveInProgress: true,
      isLayerDeleteInProgress: true,
      isSaveTemplateDialogOpen: true,
      isImportLayerTemplatePopupVisible: true,
    } as LayersState;

    const result: LayersState = reducer(<any>state, action);

    expect(result).toBeDefined();
    expect(result.isSaveTemplateDialogOpen).toBeFalse();
    expect(result.manageLayersVisible).toBeFalse();
    expect(result.isLayerSaveInProgress).toBeFalse();
    expect(result.isLayerDeleteInProgress).toBeFalse();
    expect(result.isSaveTemplateDialogOpen).toBeFalse();
    expect(result.isImportLayerTemplatePopupVisible).toBeFalse();
  });

  describe('Layer Actions to Verify', () => {
    test.each([true, false])(
      'toggleManageLayerSlider set value as given',
      fakeAsync((value) => {
        const state = { manageLayersVisible: !value };
        const result = reducer(<any>state, LayersActions.toggleManageLayerSlider({ state: value }));

        expect(result.manageLayersVisible).toBe(value);
      })
    );

    test.each([true, false])(
      'toggleCreateLayerDialog set value as given',
      fakeAsync((value) => {
        const state = { isCreateOrEditLayerPopupVisible: !value };
        const result = reducer(<any>state, LayersActions.toggleCreateLayerDialog({ state: value }));

        expect(result.isCreateOrEditLayerPopupVisible).toBe(value);
      })
    );

    it('createLayerSuccess should add new layer with existing layers', fakeAsync(() => {
      const state = {
        layers: [],
        isLayerSaveInProgress: true,
        isCreateOrEditLayerPopupVisible: true,
      };

      const newLayer: Layer = {
        id: 'id',
        name: 'layerName',
        estimateId: 'est-1',
        styleId: 'style-1',
      };

      const result = reducer(<any>state, LayersActions.createLayerSuccess({ layer: newLayer }));

      expect(result.layers).toEqual([newLayer]);
      expect(result.isLayerSaveInProgress).toBeFalsy();
      expect(result.isCreateOrEditLayerPopupVisible).toBeFalsy();
    }));

    it('createLayer should isLayerSaveInProgress to true', fakeAsync(() => {
      const state = { isLayerSaveInProgress: false };
      const result = reducer(<any>state, LayersActions.createLayer({ layerName: 'layerName', styleId: 'style-id' }));
      expect(result.isLayerSaveInProgress).toBeTruthy();
    }));

    it('loadLayerNodesFailure should nodesLoaded to true', fakeAsync(() => {
      const state = {
        layers: [],
        nodesLoaded: false,
      };
      const result = reducer(<any>state, LayersActions.loadLayerNodesFailure({ error: <any>{} }));
      expect(result.nodesLoaded).toBeTruthy();
    }));

    describe('loadLayerNodesSuccess', () => {
      it('should set nodesLoaded to true & set layers with default prepended', fakeAsync(() => {
        const state = {
          layers: [],
          nodesLoaded: false,
        };
        const mockPayload: Layer[] = [{ id: 'id-1', name: 'Test', estimateId: 'est-1', styleId: 'test-id' }];
        const defaultLayer: Layer = {
          id: 'default',
          name: 'Default',
          estimateId: null,
          styleId: null,
        };
        const allLayers = [defaultLayer, ...mockPayload];
        const result = reducer(<any>state, LayersActions.loadLayerNodesSuccess({ layers: mockPayload }));

        expect(result.nodesLoaded).toBeTruthy();
        expect(result.layers).toEqual(allLayers);
      }));

      it('should not load default layer when layers already contain Default', fakeAsync(() => {
        const state = {
          layers: [],
          nodesLoaded: false,
        };
        const mockPayload: Layer[] = [
          { id: 'id-1', name: 'Test', estimateId: 'est-1', styleId: 'test-id' },
          { id: 'id-2', name: 'Default', estimateId: 'est-1', styleId: 'test-id-2' },
        ];
        const result = reducer(<any>state, LayersActions.loadLayerNodesSuccess({ layers: mockPayload }));

        expect(result.nodesLoaded).toBeTruthy();
        expect(result.layers).toEqual(mockPayload);
      }));

      it('should handle case-insensitive default layer detection', fakeAsync(() => {
        const state = {
          layers: [],
          nodesLoaded: false,
        };
        const mockPayload: Layer[] = [
          { id: 'id-1', name: 'Test', estimateId: 'est-1', styleId: 'test-id' },
          { id: 'id-2', name: 'default', estimateId: 'est-1', styleId: 'test-id-2' },
        ];
        const result = reducer(<any>state, LayersActions.loadLayerNodesSuccess({ layers: mockPayload }));

        expect(result.nodesLoaded).toBeTruthy();
        expect(result.layers).toEqual(mockPayload);
      }));

      it('should prepend imported layers and keep non-imported existing layers', fakeAsync(() => {
        const state = {
          layers: [
            { id: 'default', name: 'Default', estimateId: null, styleId: null },
            { id: 'existing-1', name: 'Existing 1', estimateId: 'est-1', styleId: null },
            { id: 'existing-2', name: 'Existing 2', estimateId: 'est-1', styleId: null },
          ],
        };

        const importedLayers: Layer[] = [
          { id: 'imported-1', name: 'Imported 1', estimateId: 'est-1', styleId: 's-1' },
          { id: 'imported-2', name: 'Imported 2', estimateId: 'est-1', styleId: null },
        ];

        const result = reducer(<any>state, LayersActions.importLayersFromLayerTemplateSuccess({ importedLayers }));

        expect(result.layers).toEqual([
          importedLayers[0],
          importedLayers[1],
          { id: 'default', name: 'Default', estimateId: null, styleId: null },
          { id: 'existing-1', name: 'Existing 1', estimateId: 'est-1', styleId: null },
          { id: 'existing-2', name: 'Existing 2', estimateId: 'est-1', styleId: null },
        ]);
      }));

      it('should replace existing layers when imported layer ids overlap', fakeAsync(() => {
        const state = {
          layers: [
            { id: 'layer-1', name: 'Old Name', estimateId: 'est-1', styleId: 'old-style' },
            { id: 'layer-2', name: 'Layer 2', estimateId: 'est-1', styleId: null },
          ],
        };

        const importedLayers: Layer[] = [
          { id: 'layer-1', name: 'New Name', estimateId: 'est-1', styleId: 'new-style' },
        ];

        const result = reducer(<any>state, LayersActions.importLayersFromLayerTemplateSuccess({ importedLayers }));

        expect(result.layers).toEqual([
          { id: 'layer-1', name: 'New Name', estimateId: 'est-1', styleId: 'new-style' },
          { id: 'layer-2', name: 'Layer 2', estimateId: 'est-1', styleId: null },
        ]);
      }));
    });

    it('loadLayerNodes should nodesLoaded to false', fakeAsync(() => {
      const state = {
        layers: [],
        nodesLoaded: true,
      };
      const result = reducer(<any>state, LayersActions.loadLayerNodes());
      expect(result.nodesLoaded).toBeFalsy();
    }));

    it('isLayerDeleteInProgress should set true when deleteLayer is received', fakeAsync(() => {
      const state = { isLayerDeleteInProgress: false };
      const result = reducer(<any>state, LayersActions.deleteLayer());
      expect(result.isLayerDeleteInProgress).toBeTruthy();
    }));

    it('isLayerDeleteInProgress should set false when deleteLayerFailure is received', fakeAsync(() => {
      const state = { isLayerDeleteInProgress: true };
      const result = reducer(<any>state, LayersActions.deleteLayerFailure(<any>{}));
      expect(result.isLayerDeleteInProgress).toBeFalsy();
    }));

    it('should set selectedLayerId with given id on setSelectedLayer', fakeAsync(() => {
      const state = { selectedLayerId: null };
      const layerId = 'layer-id1';
      const result = reducer(<any>state, LayersActions.setSelectedLayer({ layerId }));
      expect(result.selectedLayerId).toEqual(layerId);
    }));

    it('should set null to selectedLayerId on clearSelectelayer', fakeAsync(() => {
      const layerId = 'layer-id1';
      const state = { selectedLayerId: layerId };
      const result = reducer(<any>state, LayersActions.clearSelectelayer());
      expect(result.selectedLayerId).toBeNull();
    }));

    it('should remove layer when deleteLayerSuccess is received', fakeAsync(() => {
      const state = {
        layers: [
          <Layer>{ id: 'layer-1', name: 'Layer 1', estimateId: 'est-1', styleId: null },
          <Layer>{ id: 'layer-2', name: 'Layer 2', estimateId: 'est-1', styleId: null },
        ],
        selectedLayerId: 'layer-1',
        isLayerDeleteInProgress: true,
      };

      const result = reducer(<any>state, LayersActions.deleteLayerSuccess({ layerId: 'layer-1' }));

      expect(result.layers.length).toBe(1);
      expect(result.layers[0].id).toBe('layer-2');
      expect(result.selectedLayerId).toBeNull();
      expect(result.isLayerDeleteInProgress).toBeFalse();
    }));

    it('isLayerSaveInProgress should set true when patchLayer is received', fakeAsync(() => {
      const state = { isLayerSaveInProgress: false };
      const result = reducer(
        <any>state,
        LayersActions.patchLayer({ layerId: 'layer-id', layerName: 'layerName', styleId: 'style-id' })
      );
      expect(result.isLayerSaveInProgress).toBeTruthy();
    }));

    it('isLayerSaveInProgress should set false when patchLayerFailure is received', fakeAsync(() => {
      const state = { isLayerSaveInProgress: true };
      const result = reducer(<any>state, LayersActions.patchLayerFailure(<any>{}));
      expect(result.isLayerSaveInProgress).toBeFalsy();
    }));

    it('should update layer when patchLayerSuccess is received', fakeAsync(() => {
      const state = {
        layers: [<Layer>{ id: 'layer-1', name: 'Old Name', estimateId: 'est-1', styleId: 'old-style' }],
        selectedLayerId: 'layer-1',
        isLayerSaveInProgress: true,
      };

      const updatedLayer: Layer = { id: 'layer-1', name: 'New Name', estimateId: 'est-1', styleId: 'new-style' };
      const result = reducer(<any>state, LayersActions.patchLayerSuccess({ layer: updatedLayer }));

      expect(result.layers[0]).toEqual(updatedLayer);
      expect(result.selectedLayerId).toBeNull();
      expect(result.isLayerSaveInProgress).toBeFalse();
      expect(result.isCreateOrEditLayerPopupVisible).toBeFalse();
    }));

    it('should update layer style when setLayerStyleSuccess is received', fakeAsync(() => {
      const state = {
        layers: [
          <Layer>{ id: 'layer-1', name: 'Layer 1', estimateId: 'est-1', styleId: null },
          <Layer>{ id: 'layer-2', name: 'Layer 2', estimateId: 'est-1', styleId: null },
        ],
      };
      const action = LayersActions.setLayerStyleSuccess({
        layerId: 'layer-1',
        styleId: 'new-style-id',
      });

      const result = reducer(<any>state, action);

      expect(result.layers[0].styleId).toEqual('new-style-id');
      expect(result.layers[1].styleId).toBeNull();
    }));

    it('setActiveLayer should set the activeLayerName when layer found', () => {
      const state = {
        ...initialState,
        layers: [
          { id: 'id-1', name: 'layer-name-1', estimateId: 'est-1', styleId: null } as Layer,
          { id: 'id-2', name: 'layer-name-2', estimateId: 'est-1', styleId: null } as Layer,
        ],
      };
      const result: LayersState = reducer(state, LayersActions.setActiveLayer({ layerId: 'id-1' }));

      expect(result.activeLayerName).toEqual('layer-name-1');
    });

    it('setActiveLayer should not change state when layer not found', () => {
      const state = {
        ...initialState,
        layers: [{ id: 'id', name: 'layer-name', estimateId: 'est-1', styleId: null } as Layer],
        activeLayerName: 'layer-name',
      };
      const result: LayersState = reducer(state, LayersActions.setActiveLayer({ layerId: 'other-id' }));

      expect(result.activeLayerName).toEqual('layer-name');
    });

    it('setActiveLayer should not change state when layer already set', () => {
      const state = {
        ...initialState,
        activeLayerName: 'layer-name-1',
        layers: [
          { id: 'id-1', name: 'layer-name-1', estimateId: 'est-1', styleId: null } as Layer,
          { id: 'id-2', name: 'layer-name-2', estimateId: 'est-1', styleId: null } as Layer,
        ],
      };
      const result: LayersState = reducer(state, LayersActions.setActiveLayer({ layerId: 'id-1' }));

      expect(result).toBe(state);
    });

    it('setActiveLayerName should set the activeLayerName', () => {
      const result: LayersState = reducer(initialState, LayersActions.setActiveLayerName({ layerName: 'layer-name' }));

      expect(result.activeLayerName).toEqual('layer-name');
    });
  });

  describe('initializeLayerTemplatesForestSuccess', () => {
    it('should set customerLayerTemplateForestId as given', fakeAsync(() => {
      const result = reducer(
        initialState,
        LayersActions.initializeLayerTemplatesForestSuccess({ forestId: 'new-forest-id' })
      );
      expect(result.customerLayerTemplateForestId).toEqual('new-forest-id');
    }));
  });

  describe('loadLayerTemplatesSuccess', () => {
    it('should set layerTemplates as given', fakeAsync(() => {
      const layerTemplates = <LayerTemplate[]>[{ name: 'Layer template 1' }, { name: 'Layer template 2' }];
      const result = reducer(initialState, LayersActions.loadLayerTemplatesSuccess({ layerTemplates }));
      expect(result.layerTemplates.length).toBe(2);
      expect(result.layerTemplates[0].name).toBe('Layer template 1');
      expect(result.layerTemplates[1].name).toBe('Layer template 2');
    }));
  });

  describe('toggleSaveLayerTemplateDialog', () => {
    [true, false].forEach((storedValue) =>
      it('should set isSaveTemplateDialogOpen as opposed value of what is stored in state', fakeAsync(() => {
        const state = { isSaveTemplateDialogOpen: storedValue };
        const result = reducer(<any>state, LayersActions.toggleSaveLayerTemplateDialog());
        expect(result.isSaveTemplateDialogOpen).toBe(!storedValue);
      }))
    );
  });

  describe('createLayerTemplate', () => {
    it('should set isLayerTemplateSaveInProgress as true', fakeAsync(() => {
      const state = { isLayerTemplateSaveInProgress: false };
      const result = reducer(
        <any>state,
        LayersActions.createLayerTemplate({
          layerTemplateToCreate: { name: 'Layer template 1' } as LayerTemplateToCreate,
        })
      );
      expect(result.isLayerTemplateSaveInProgress).toBeTrue();
    }));
  });

  describe('createLayerTemplateSuccess', () => {
    it('should add the new layer template to array', fakeAsync(() => {
      const state = { layerTemplates: <LayerTemplate[]>[{ name: 'Layer template 1' }, { name: 'Layer template 2' }] };
      const result = reducer(
        <any>state,
        LayersActions.createLayerTemplateSuccess({ layerTemplate: { name: 'Layer template 3' } as LayerTemplate })
      );
      expect(result.layerTemplates.length).toBe(3);
      expect(result.layerTemplates[0].name).toBe('Layer template 1');
      expect(result.layerTemplates[1].name).toBe('Layer template 2');
      expect(result.layerTemplates[2].name).toBe('Layer template 3');
      expect(result.isLayerTemplateSaveInProgress).toBeFalse();
    }));
  });

  describe('updateLayerTemplateSuccess', () => {
    it('should update the layer template with given id', fakeAsync(() => {
      const layerTemplate: LayerTemplate = {
        id: 'layerTemplateId',
        name: 'Layer template 1',
        industries: ['electrical', 'mechanical'],
        layers: [],
      };

      const state = {
        layerTemplates: <LayerTemplate[]>[
          { id: 'layerTemplateId', name: 'Layer template 1' },
          { id: 'layerTemplateId_2', name: 'Layer template 2' },
        ],
      };

      const result = reducer(<any>state, LayersActions.updateLayerTemplateSuccess({ layerTemplate }));

      expect(result.layerTemplates.length).toBe(2);
      expect(result.layerTemplates[0]).toEqual(layerTemplate);
    }));
  });

  describe('changeLayerTemplateLayerNodesSuccess', () => {
    it('should update the layer template with layer nodes', fakeAsync(() => {
      const layerTemplateId_2 = 'layerTemplateId_2';
      const state = {
        layerTemplates: <LayerTemplate[]>[
          { id: 'layerTemplateId_1', name: 'layerTemplateId_1' },
          { id: layerTemplateId_2, name: 'layerTemplateId_2' },
        ],
      };

      const layerNodes: LayerNode[] = [
        { id: 'layerNodeId_1', treeId: layerTemplateId_2, forestId: 'forestId', nodeName: 'layerNode 1' },
        { id: 'layerNodeId_2', treeId: layerTemplateId_2, forestId: 'forestId', nodeName: 'layerNode 2' },
      ];

      const result = reducer(
        <any>state,
        LayersActions.changeLayerTemplateLayerNodesSuccess({
          layerTemplateId: layerTemplateId_2,
          layerNodes: layerNodes,
        })
      );

      expect(result.layerTemplates.length).toBe(2);
      expect(result.layerTemplates[0].layers).toBe(undefined);
      expect(result.layerTemplates[1].layers).toEqual(layerNodes);
    }));

    it('should update the layer template with layer nodes and sort them', fakeAsync(() => {
      const layerTemplateId_2 = 'layerTemplateId_2';
      const state = {
        layerTemplates: [
          { id: 'layerTemplateId_1', name: 'layerTemplateId_1' } as LayerTemplate,
          { id: layerTemplateId_2, name: 'layerTemplateId_2' } as LayerTemplate,
        ],
      };

      const layerNodes: LayerNode[] = [
        { id: 'layerNodeId_2', treeId: layerTemplateId_2, forestId: 'forestId', nodeName: 'layerNode 2' },
        { id: 'layerNodeId_1', treeId: layerTemplateId_2, forestId: 'forestId', nodeName: 'layerNode 1' },
        { id: 'layerNodeId_3', treeId: layerTemplateId_2, forestId: 'forestId', nodeName: 'layerNode 3' },
      ];

      const sortedLayerNodesByNodeName = [...layerNodes].sort((a, b) =>
        a.nodeName.localeCompare(b.nodeName, undefined, { sensitivity: 'base' })
      );

      const result = reducer(
        <any>state,
        LayersActions.changeLayerTemplateLayerNodesSuccess({
          layerTemplateId: layerTemplateId_2,
          layerNodes: layerNodes,
        })
      );

      expect(result.layerTemplates.length).toBe(2);
      expect(result.layerTemplates[0].layers).toBe(undefined);
      expect(result.layerTemplates[1].layers).toEqual(sortedLayerNodesByNodeName);
    }));

    it('should update the layer template with un-deleted layer nodes and sort them', fakeAsync(() => {
      const layerTemplateId_2 = 'layerTemplateId_2';
      const state = {
        layerTemplates: [
          { id: 'layerTemplateId_1', name: 'layerTemplateId_1' } as LayerTemplate,
          { id: layerTemplateId_2, name: 'layerTemplateId_2' } as LayerTemplate,
        ],
      };

      const layerNodes: LayerNode[] = [
        { id: 'layerNodeId_2', treeId: layerTemplateId_2, forestId: 'forestId', nodeName: 'layerNode 2' },
        {
          id: 'layerNodeId_4',
          treeId: layerTemplateId_2,
          forestId: 'forestId',
          nodeName: 'layerNode 4',
          deleted: true,
        },
        { id: 'layerNodeId_1', treeId: layerTemplateId_2, forestId: 'forestId', nodeName: 'layerNode 1' },
        { id: 'layerNodeId_3', treeId: layerTemplateId_2, forestId: 'forestId', nodeName: 'layerNode 3' },
        {
          id: 'layerNodeId_5',
          treeId: layerTemplateId_2,
          forestId: 'forestId',
          nodeName: 'layerNode 5',
          deleted: true,
        },
      ];

      const undeletedAndSortedLayerNodesByNodeName = layerNodes
        .filter((n) => !n.deleted)
        .sort((a, b) => a.nodeName.localeCompare(b.nodeName, undefined, { sensitivity: 'base' }));

      const result = reducer(
        <any>state,
        LayersActions.changeLayerTemplateLayerNodesSuccess({
          layerTemplateId: layerTemplateId_2,
          layerNodes: layerNodes,
        })
      );

      expect(result.layerTemplates.length).toBe(2);
      expect(result.layerTemplates[0].layers).toBe(undefined);
      expect(result.layerTemplates[1].layers).toEqual(undeletedAndSortedLayerNodesByNodeName);
    }));
  });

  describe('loadLayerTemplateLayerNodesSuccess', () => {
    it('should update the layer template with layer nodes', fakeAsync(() => {
      const layerTemplateId_2 = 'layerTemplateId_2';
      const state = {
        layerTemplates: <LayerTemplate[]>[
          { id: 'layerTemplateId_1', name: 'layerTemplateId_1' },
          { id: layerTemplateId_2, name: 'layerTemplateId_2' },
        ],
      };

      const layerNodes: LayerNode[] = [
        { id: 'layerNodeId_1', treeId: layerTemplateId_2, forestId: 'forestId', nodeName: 'layerNode 1' },
        { id: 'layerNodeId_2', treeId: layerTemplateId_2, forestId: 'forestId', nodeName: 'layerNode 2' },
      ];

      const result = reducer(
        <any>state,
        LayersActions.loadLayerTemplateLayerNodesSuccess({
          layerTemplateId: layerTemplateId_2,
          layerNodes: layerNodes,
        })
      );

      expect(result.layerTemplates.length).toBe(2);
      expect(result.layerTemplates[0].layers).toBe(undefined);
      expect(result.layerTemplates[1].layers).toEqual(layerNodes);
    }));
  });

  describe('deleteLayerTemplateSuccess', () => {
    it('should delete the layer template from state', () => {
      const state = {
        layerTemplates: [
          { id: 'layer-template-id-1', name: 'layer-template-1' },
          { id: 'layer-template-id-2', name: 'layer-template-2' },
        ] as LayerTemplate[],
      };
      const result = reducer(
        <any>state,
        LayersActions.deleteLayerTemplateSuccess({ deletedLayerTemplateId: state.layerTemplates[0].id })
      );

      expect(result.layerTemplates.length).toBe(1);
      expect(result.layerTemplates[0]).toEqual({
        id: 'layer-template-id-2',
        name: 'layer-template-2',
      } as LayerTemplate);
      expect(result.layerTemplates[1]).toBeUndefined();
    });
  });

  describe('toggleImportLayerTemplateDialog', () => {
    [true, false].forEach((storedValue) => {
      it('should set isImportLayerTemplatePopupVisible as opposed value of what is stored in state', fakeAsync(() => {
        const state = { isImportLayerTemplatePopupVisible: storedValue };
        const result = reducer(<any>state, LayersActions.toggleImportLayerTemplateDialog());
        expect(result.isImportLayerTemplatePopupVisible).toBe(!storedValue);
      }));
    });
  });
});
