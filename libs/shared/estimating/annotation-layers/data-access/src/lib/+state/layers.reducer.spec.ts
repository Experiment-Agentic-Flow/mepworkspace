import { fakeAsync } from '@angular/core/testing';
import {
  LayerNode,
  LayerTemplate,
  LayerTemplateToCreate,
  LayerTreeResponse,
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

    it('addLayerNodeSuccess should add new node with existing nodes', fakeAsync(() => {
      const state = {
        layers: [],
        isLayerSaveInProgress: true,
        isCreateOrEditLayerPopupVisible: true,
      };

      const newNode = <LayerNode>{
        forestId: 'forest-id',
        treeId: 'tree-id',
        id: 'id',
        nodeName: 'nodeName',
      };

      const result = reducer(<any>state, LayersActions.addLayerNodeSuccess({ node: newNode }));
      const expectedLayers = <LayerNode[]>[newNode];

      expect(result.layers).toEqual(expectedLayers);
      expect(result.isLayerSaveInProgress).toBeFalsy();
      expect(result.isCreateOrEditLayerPopupVisible).toBeFalsy();
    }));

    it('addLayerNode should isLayerSaveInProgress to true', fakeAsync(() => {
      const state = { isLayerSaveInProgress: false };
      const result = reducer(<any>state, LayersActions.addLayerNode({ layerName: 'layerName', styleId: 'style-id' }));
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
      it('loadLayerNodesSuccess should nodesLoaded to true & set layers', fakeAsync(() => {
        const state = {
          layers: [],
          nodesLoaded: false,
        };
        const mockPayload: LayerNode[] = <any>[
          {
            id: 'id-1',
            nodeName: 'Test',
            metadata: { styleReferenceId: 'test-id' },
            treeId: null,
            forestId: null,
            deleted: false,
          },
        ];
        const defaultLayerNode: LayerNode = {
          id: 'default',
          nodeName: 'Default',
          metadata: { styleReferenceId: null },
          treeId: null,
          forestId: null,
          deleted: false,
        };
        const allLayerNodes = [defaultLayerNode, ...mockPayload];
        const result = reducer(<any>state, LayersActions.loadLayerNodesSuccess({ layerNodes: mockPayload }));

        expect(result.nodesLoaded).toBeTruthy();
        expect(result.layers).toEqual(allLayerNodes);
      }));

      it('loadLayerNodesSuccess should not load default layer node when layers contain default', fakeAsync(() => {
        const state = {
          layers: [],
          nodesLoaded: false,
        };
        const mockPayload: LayerNode[] = <any>[
          {
            id: 'id-1',
            nodeName: 'Test',
            metadata: { styleReferenceId: 'test-id' },
            treeId: null,
            forestId: null,
            deleted: false,
          },
          {
            id: 'id-2',
            nodeName: 'Default',
            metadata: { styleReferenceId: 'test-id-2' },
            treeId: null,
            forestId: null,
            deleted: false,
          },
        ];
        const allLayerNodes = [...mockPayload];
        const result = reducer(<any>state, LayersActions.loadLayerNodesSuccess({ layerNodes: mockPayload }));

        expect(result.nodesLoaded).toBeTruthy();
        expect(result.layers).toEqual(allLayerNodes);
      }));

      it('loadLayerNodesSuccess should not load default layer node when layers contain default & change the selected', fakeAsync(() => {
        const state = {
          layers: [],
          nodesLoaded: false,
          activeLayerId: 'id-1',
        };
        const mockPayload: LayerNode[] = <any>[
          {
            id: 'id-1',
            nodeName: 'Test',
            metadata: { styleReferenceId: 'test-id' },
            treeId: null,
            forestId: null,
            deleted: false,
          },
          {
            id: 'id-2',
            nodeName: 'Default',
            metadata: { styleReferenceId: 'test-id-2' },
            treeId: null,
            forestId: null,
            deleted: false,
          },
        ];
        const allLayerNodes = [...mockPayload];
        const result = reducer(<any>state, LayersActions.loadLayerNodesSuccess({ layerNodes: mockPayload }));

        expect(result.nodesLoaded).toBeTruthy();
        expect(result.layers).toEqual(allLayerNodes);
        expect(result.activeLayerId).not.toEqual('default');
      }));
    });

    it('loadLayerNodes should nodesLoaded to false & clear layers', fakeAsync(() => {
      const state = {
        layers: [],
        nodesLoaded: false,
      };
      const result = reducer(<any>state, LayersActions.loadLayerNodes());
      expect(result.nodesLoaded).toBeFalsy();
      expect(result.layers).toEqual([]);
    }));

    it('createLayerTreeSuccess should set treeLoaded as true, currentTree & isCreateOrEditLayerPopupVisible as false', fakeAsync(() => {
      const state = {
        currentTree: null,
        treeLoaded: false,
        isCreateOrEditLayerPopupVisible: false,
      };
      const treeInfo = <LayerTreeResponse>{
        forestId: 'forest-id',
        treeId: 'tree-id',
        id: '1',
        createdAt: 'date',
        createdBy: 'created-id',
        modifiedBy: 'user-id',
        modifiedAt: 'modified-at',
        v: 1,
        name: 'estimate layer tree',
        type: 'MEP Layer Tree',
      };
      const result = reducer(<any>state, LayersActions.createLayerTreeSuccess({ treeDetail: treeInfo }));
      expect(result.treeLoaded).toBeTruthy();
      expect(result.currentTree).toEqual(treeInfo);
    }));

    it('checkAndCreateLayersTreeSuccess should set treeLoaded as true, currentTree & isCreateOrEditLayerPopupVisible as false', fakeAsync(() => {
      const state = {
        currentTree: null,
        treeLoaded: false,
        isCreateOrEditLayerPopupVisible: false,
      };
      const treeInfo = <LayerTreeResponse>{
        forestId: 'forest-id',
        treeId: 'tree-id',
        id: '1',
        createdAt: 'date',
        createdBy: 'created-id',
        modifiedBy: 'user-id',
        modifiedAt: 'modified-at',
        v: 1,
        name: 'estimate layer tree',
        type: 'MEP Layer Tree',
      };
      const result = reducer(<any>state, LayersActions.checkAndCreateLayersTreeSuccess({ treeDetail: treeInfo }));
      expect(result.treeLoaded).toBeTruthy();
      expect(result.currentTree).toEqual(treeInfo);
    }));

    it('checkAndCreateLayersTree should set treeLoaded as true, currentTree as null & set dialog/slider/saveinProgress as false', fakeAsync(() => {
      const treeInfo = <LayerTreeResponse>{
        forestId: 'forest-id',
        treeId: 'tree-id',
        id: '1',
        createdAt: 'date',
        createdBy: 'created-id',
        modifiedBy: 'user-id',
        modifiedAt: 'modified-at',
        v: 1,
        name: 'estimate layer tree',
        type: 'MEP Layer Tree',
      };

      const state = {
        currentTree: treeInfo,
        treeLoaded: true,
        layers: [],
        isCreateOrEditLayerPopupVisible: true,
        isLayerSaveInProgress: true,
        manageLayersVisible: true,
      };

      const result = reducer(
        <any>state,
        LayersActions.checkAndCreateLayersTree({ forestId: 'forest-id', treeId: 'tree-id' })
      );

      expect(result.currentTree).toBeNull();
      expect(result.treeLoaded).toBeFalsy();
      expect(result.isCreateOrEditLayerPopupVisible).toBeFalsy();
      expect(result.isLayerSaveInProgress).toBeFalsy();
      expect(result.manageLayersVisible).toBeFalsy();
    }));

    it('initializeEstimateTreeFailure should set estimateTreeId as null', fakeAsync(() => {
      const state = { estimateTreeId: 'some-id' };
      const result = reducer(<any>state, LayersActions.initializeEstimateTreeFailure({ error: <any>{} }));
      expect(result.estimateTreeId).toBeNull();
    }));

    it('initializeEstimateTreeSuccess should set estimateTreeId as given', fakeAsync(() => {
      const state = { estimateTreeId: null };
      const result = reducer(<any>state, LayersActions.initializeEstimateTreeSuccess({ treeId: 'new-tree-id' }));
      expect(result.estimateTreeId).toEqual('new-tree-id');
    }));

    it('initializeLayersForestFailure should set customerForestId as null', fakeAsync(() => {
      const state = { customerForestId: 'some-id' };
      const result = reducer(<any>state, LayersActions.initializeLayersForestFailure({ error: <any>{} }));
      expect(result.customerLayerForestId).toBeNull();
    }));

    it('initializeLayersForestSuccess should set customerForestId as given', fakeAsync(() => {
      const state = { customerForestId: null };
      const result = reducer(<any>state, LayersActions.initializeLayersForestSuccess({ forestId: 'new-forest-id' }));
      expect(result.customerLayerForestId).toEqual('new-forest-id');
    }));

    it('isLayerDeleteInProgress should set true when deleteLayer is received', fakeAsync(() => {
      const state = { isLayerDeleteInProgress: false };
      const result = reducer(<any>state, LayersActions.deleteLayer());
      expect(result.isLayerDeleteInProgress).toBeTruthy();
    }));

    it('isLayerDeleteInProgress should set true when deleteLayerFailure is received', fakeAsync(() => {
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

    it('should update deleted as true when deleteLayerSuccess is received', fakeAsync(() => {
      const state = {
        layers: [
          <LayerNode>{
            forestId: 'forest-id',
            treeId: 'tree-id',
            id: 'layer-1',
            nodeName: 'nodeName',
            deleted: false,
          },
        ],
        activeLayerId: 'test-layer',
        selectedLayerId: 'layer-1',
        isLayerDeleteInProgress: true,
      };

      const treeInfo = <LayerNode>{
        forestId: 'forest-id',
        treeId: 'tree-id',
        id: 'layer-1',
      };
      const result = reducer(<any>state, LayersActions.deleteLayerSuccess({ node: treeInfo }));

      const expected = <any>{
        layers: [
          <LayerNode>{
            forestId: 'forest-id',
            treeId: 'tree-id',
            id: 'layer-1',
            nodeName: 'nodeName',
            deleted: true,
          },
        ],
        activeLayerId: 'test-layer',
        selectedLayerId: null,
        isLayerDeleteInProgress: false,
      };
      expect(result).toEqual(expected);
    }));

    it('isLayerSaveInProgress should set true when editLayerNode is received', fakeAsync(() => {
      const state = { isLayerSaveInProgress: false };
      const result = reducer(
        <any>state,
        LayersActions.editLayerNode({ layerId: 'layer-id', layerName: 'layerName', styleId: 'style-id' })
      );
      expect(result.isLayerSaveInProgress).toBeTruthy();
    }));

    it('isLayerSaveInProgress should set true when editLayerNodeFailure is received', fakeAsync(() => {
      const state = { isLayerSaveInProgress: true };
      const result = reducer(<any>state, LayersActions.editLayerNodeFailure(<any>{}));
      expect(result.isLayerSaveInProgress).toBeFalsy();
    }));

    it('should update isLayerSaveInProgress as false when editLayerNodeSuccess is received', fakeAsync(() => {
      const state = {
        layers: [
          <LayerNode>{
            forestId: 'forest-id',
            treeId: 'tree-id',
            id: 'layer-1',
            nodeName: 'nodeName',
          },
        ],
        selectedLayerId: 'layer-1',
        isLayerSaveInProgress: true,
      };

      const treeInfo = <LayerNode>{
        forestId: 'forest-id',
        treeId: 'tree-id',
        id: 'layer-1',
      };
      const result = reducer(<any>state, LayersActions.editLayerNodeSuccess({ node: treeInfo }));

      const expected = <any>{
        layers: [
          <LayerNode>{
            forestId: 'forest-id',
            treeId: 'tree-id',
            id: 'layer-1',
            nodeName: 'nodeName',
          },
        ],
        selectedLayerId: null,
        isLayerSaveInProgress: false,
        isCreateOrEditLayerPopupVisible: false,
      };
      expect(result).toEqual(expected);
    }));

    it('should update layer style when setLayerStyleSuccess is received', fakeAsync(() => {
      const initialState = {
        layers: [
          <LayerNode>{
            id: 'layer-1',
            metadata: {},
          },
          <LayerNode>{
            id: 'layer-2',
            metadata: {},
          },
        ],
      };
      const action = LayersActions.setLayerStyleSuccess({
        layerId: 'layer-1',
        styleId: 'new-style-id',
      });

      const result = reducer(<any>initialState, action);

      const expectedState = {
        layers: [
          <LayerNode>{
            id: 'layer-1',
            metadata: {
              styleReferenceId: 'new-style-id',
            },
          },
          <LayerNode>{
            id: 'layer-2',
            metadata: {},
          },
        ],
      };

      expect(result).toEqual(expectedState);
    }));

    it('should update activeLayerId as default when it is same as deleted layer id', fakeAsync(() => {
      const state = {
        layers: [
          <LayerNode>{
            forestId: 'forest-id',
            treeId: 'tree-id',
            id: 'layer-1',
            nodeName: 'nodeName',
            deleted: false,
          },
        ],
        selectedLayerId: 'layer-1',
        activeLayerId: 'layer-1',
        isLayerDeleteInProgress: true,
      };

      const treeInfo = <LayerNode>{
        forestId: 'forest-id',
        treeId: 'tree-id',
        id: 'layer-1',
      };
      const result = reducer(<any>state, LayersActions.deleteLayerSuccess({ node: treeInfo }));
      expect(result.activeLayerId).toBe('default');
    }));

    it('setActiveLayer should set the activeLayerId', () => {
      const action = LayersActions.setActiveLayer({ layerId: '1' });
      const result: LayersState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.activeLayerId).toEqual('1');
    });
  });

  it('should set the activeLayerId on resetActiveLayer', () => {
    const action = LayersActions.resetActiveLayer();
    const result: LayersState = reducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.activeLayerId).toEqual('default');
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

      const sortedLayerNodesByNodeName = layerNodes.sort((a, b) =>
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

      const sortedLayerNodesByNodeName = layerNodes.sort((a, b) =>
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
