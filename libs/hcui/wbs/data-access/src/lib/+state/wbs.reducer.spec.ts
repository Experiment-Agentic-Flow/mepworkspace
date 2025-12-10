import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Tier, WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import * as WbsActions from './wbs.actions';
import { initialState, wbsReducer, WbsState } from './wbs.reducer';
import { HcuiWbsEvents } from '@hcworkspace/hcui/wbs/api';

describe('Wbs Reducer', () => {
  it('should set customerForest with forestId and the additionalTreesToCreate on createCustomerForestWbsSuccess', () => {
    const treeResponse: WbsTreeResponse = <any>{
      forestId: 'testForestId',
      id: 'testTreeId',
    };
    const expectedAdditionalTreesToCreate = { treeId: 'testTree1', treeName: 'Tree 1' };
    const action = WbsActions.createCustomerForestWbsSuccess({
      wbsTreeResponse: treeResponse,
      additionalTreesToCreate: [expectedAdditionalTreesToCreate],
    });

    const newState = wbsReducer(initialState, action);

    expect(newState.customerForest).toEqual(treeResponse.forestId);
    expect(newState.customerTrees).toEqual([treeResponse]);
    expect(newState.additionalTreesToCreate).toEqual([expectedAdditionalTreesToCreate]);
  });

  it('should load wbsReferenceData with loadReferenceDataSuccess action payload', () => {
    const wbsReferenceDataResponse: WbsReferenceData[] = [
      {
        forestId: 'testForestId',
        id: 'testId',
        industry: Industry.Electrical,
        region: 'US',
        treeId: 'testTreeId',
        treeName: 'testTreeName',
        tier: Tier.Base,
        color: 'red',
      },
    ];
    const action = WbsActions.loadWbsReferenceDataSuccess(wbsReferenceDataResponse);

    const newState = wbsReducer(initialState, action);

    expect(newState.wbsReferenceDataList).toEqual(wbsReferenceDataResponse);
  });

  it('should set customerForest with forestId on setCustomerForest', () => {
    const forestId = 'testForestId';
    const action = WbsActions.setCustomerForest({
      forestId: forestId,
      referenceTreeIdNameList: [{ treeId: 'testTree1', treeName: 'Tree 1' }],
    });

    const newState = wbsReducer(initialState, action);

    expect(newState.customerForest).toEqual(forestId);
  });

  it('should clear activeNodes, deletedNodes set nodesLoaded to false, suggestedTags and selectedTags to [] on loadNodes action', () => {
    const activeNodes: WbsNode[] = [
      <any>{
        forestId: 'testForestId',
        treeId: 'testTreeId',
        nodeName: 'testNodeName',
      },
    ];
    const deletedNodes: WbsNode[] = [
      <any>{
        forestId: 'testForestId',
        treeId: 'testTreeId',
        nodeName: 'testNodeNameDeleted',
      },
    ];
    const initialState: WbsState = <any>{ activeNodes: activeNodes, deletedNodes: deletedNodes };
    const expectedPayload = [{ forestId: 'ForestTest', treeId: 'TreeTest', deletedNodes: false }];

    const action = WbsActions.loadNodes({ treesInformation: expectedPayload });

    const newState = wbsReducer(initialState, action);

    expect(newState.activeNodes).toEqual([]);
    expect(newState.deletedNodes).toEqual([]);
    expect(newState.nodesLoaded).toEqual(false);
    expect(newState.suggestedTags).toEqual([]);
    expect(newState.selectedTags).toEqual([]);
  });

  describe('loadNodesSuccess', () => {
    it('should load activeNodes, deletedNodes and set nodesLoaded to true with loadNodesSuccess action payload', () => {
      const activeNodes: WbsNode[] = [
        <any>{
          forestId: 'testForestId',
          treeId: 'testTreeId',
          nodeName: 'testNodeName',
          deleted: false,
          isDefaultNodeCopy: false,
        },
      ];
      const deletedNodes: WbsNode[] = [
        <any>{
          forestId: 'testForestId',
          treeId: 'testTreeId',
          nodeName: 'testNodeNameDeleted',
          deleted: true,
          isDefaultNodeCopy: false,
        },
      ];

      const action = WbsActions.loadNodesSuccess({ tags: [...activeNodes, ...deletedNodes] });
      const newState = wbsReducer(initialState, action);

      expect(newState.activeNodes).toEqual(activeNodes);
      expect(newState.deletedNodes).toEqual(deletedNodes);
      expect(newState.nodesLoaded).toEqual(true);
    });

    it('should load defaultNodeCopies and set nodesLoaded to true with loadNodesSuccess action payload', () => {
      const defaultNodeCopies: WbsNode[] = [
        <any>{
          forestId: 'testForestId',
          treeId: 'testTreeId',
          nodeName: 'testNodeNameCopy',
          deleted: true,
          isDefaultNodeCopy: true,
        },
      ];

      const action = WbsActions.loadNodesSuccess({ tags: [...defaultNodeCopies] });
      const newState = wbsReducer(initialState, action);

      expect(newState.defaultNodeCopies).toEqual(defaultNodeCopies);
      expect(newState.nodesLoaded).toEqual(true);
    });
  });

  it('createNode action should clear lastCreatedNode', () => {
    const initialState: WbsState = <any>{ activeNodes: [], lastCreatedNode: { id: 'id', treeid: 'tree123' } };
    const action = WbsActions.createNode(<any>{});

    const newState = wbsReducer(initialState, action);

    expect(newState.lastCreatedNode).toBeNull();
  });

  it('createNodeSuccess action should update the list of nodes when a new node is created', () => {
    const forestId = 'testForestId';
    const treeId1 = 'treeId1';
    const treeId2 = 'treeId2';
    const nodeName = 'sameNodeName';
    const activeNodes: WbsNode[] = [
      <WbsNode>{
        forestId: forestId,
        treeId: treeId1,
        nodeName: 'testNodeName',
        id: 'id',
        deleted: false,
      },
    ];
    const node: WbsNode = {
      forestId: forestId,
      treeId: treeId1,
      nodeName: nodeName,
      id: 'nodeId',
      deleted: false,
    };
    const deletedNodes: WbsNode[] = [
      {
        forestId: forestId,
        treeId: treeId1,
        nodeName: 'a deleted node',
        id: 'idOfDeletedNode1',
        deleted: true,
      },
      {
        forestId: forestId,
        treeId: treeId2,
        nodeName: nodeName,
        id: 'idOfDeletedNode2',
        deleted: true,
      },
    ];

    const initialState: WbsState = <any>{ activeNodes: activeNodes, lastCreatedNode: node, deletedNodes: deletedNodes };

    const action = WbsActions.createNodeSuccess({ node: node });

    const newState = wbsReducer(initialState, action);

    const expectedActiveNodes = [...activeNodes, node];
    const expectedDeletedNodes = [...deletedNodes];

    expect(newState.activeNodes.length).toBe(expectedActiveNodes.length);
    expect(newState.activeNodes).toEqual(expectedActiveNodes);
    expect(newState.lastCreatedNode).toEqual(node);
    expect(newState.deletedNodes.length).toBe(expectedDeletedNodes.length);
    expect(newState.deletedNodes).toEqual(expectedDeletedNodes);
  });

  it('createNodeSuccess action should update the list of nodes when reactivate deleted node', () => {
    const forestId = 'testForestId';
    const treeId1 = 'treeId1';
    const treeId2 = 'treeId2';
    const nodeName = 'sameNodeName';
    const idOfReactivatedNode = 'idOfReactivatedNode';
    const activeNodes: WbsNode[] = [
      <WbsNode>{
        forestId: forestId,
        treeId: treeId1,
        nodeName: 'testNodeName',
        id: 'id',
        deleted: false,
      },
    ];
    const node: WbsNode = {
      forestId: forestId,
      treeId: treeId1,
      nodeName: nodeName,
      id: idOfReactivatedNode,
      deleted: false,
    };
    const deletedNodes: WbsNode[] = [
      {
        forestId: forestId,
        treeId: treeId1,
        nodeName: nodeName,
        id: idOfReactivatedNode,
        deleted: true,
      },
      {
        forestId: forestId,
        treeId: treeId2,
        nodeName: nodeName,
        id: 'idOfDeletedNode',
        deleted: true,
      },
    ];

    const initialState: WbsState = <any>{ activeNodes: activeNodes, lastCreatedNode: node, deletedNodes: deletedNodes };

    const action = WbsActions.createNodeSuccess({ node: node });

    const newState = wbsReducer(initialState, action);

    const expectedActiveNodes = [...activeNodes, node];
    const expectedDeletedNodes = [deletedNodes[1]];

    expect(newState.activeNodes.length).toBe(expectedActiveNodes.length);
    expect(newState.activeNodes).toEqual(expectedActiveNodes);
    expect(newState.lastCreatedNode).toEqual(node);
    expect(newState.deletedNodes.length).toBe(expectedDeletedNodes.length);
    expect(newState.deletedNodes).toEqual(expectedDeletedNodes);
  });

  it('wbsError action should clear lastCreatedNode', () => {
    const initialState: WbsState = <any>{ nodes: [], lastCreatedNode: { id: 'id' } };
    const action = WbsActions.wbsError();

    const newState = wbsReducer(initialState, action);

    expect(newState.lastCreatedNode).toBeNull();
  });

  it('bulkUpdateNodesFailure action should clear lastCreatedNode', () => {
    const initialState: WbsState = <any>{ nodes: [], lastCreatedNode: { id: 'id' } };
    const action = WbsActions.bulkUpdateNodesFailure({ nodes: [] });

    const newState = wbsReducer(initialState, action);

    expect(newState.lastCreatedNode).toBeNull();
  });

  it('wbsSetupError action should clear lastCreatedNode', () => {
    const initialState: WbsState = <any>{ nodes: [], lastCreatedNode: { id: 'id', treeid: 'tree123' } };
    const action = WbsActions.wbsSetupError({ message: '', error: '' });

    const newState = wbsReducer(initialState, action);

    expect(newState.lastCreatedNode).toBeNull();
  });

  it('createAdditionalTreesForForest action should set the existing customer trees', () => {
    const expectedCustomerTrees = [
      { forestId: 'id', id: 'tree123' } as WbsTreeResponse,
      { forestId: 'id', id: 'tree321' } as WbsTreeResponse,
    ];
    const initialState: WbsState = <any>{ customerTrees: [{ forestId: 'id', id: 'tree' }] };
    const action = WbsActions.createAdditionalTreesForForest({
      forestId: 'id',
      referenceTreeIdNameList: [],
      customerId: '1',
      existingTrees: expectedCustomerTrees,
    });

    const newState = wbsReducer(initialState, action);

    expect(newState.customerTrees).toEqual(expectedCustomerTrees);
  });

  it('createAdditionalTreesForForest action should keep the value from state when there is no existing customer trees in payload', () => {
    const expectedCustomerTrees = [
      { forestId: 'id', id: 'tree123' } as WbsTreeResponse,
      { forestId: 'id', id: 'tree321' } as WbsTreeResponse,
    ];
    const initialState: WbsState = <any>{ customerTrees: expectedCustomerTrees };
    const action = WbsActions.createAdditionalTreesForForest({
      forestId: 'id',
      referenceTreeIdNameList: [],
      customerId: '1',
    });

    const newState = wbsReducer(initialState, action);

    expect(newState.customerTrees).toEqual(expectedCustomerTrees);
  });

  it('createAdditionalTreesForForestSuccess action should set customerTrees', () => {
    const expectedCustomerTrees = [<any>{ forestId: 'id', treeId: 'tree123' }];
    const action = HcuiWbsEvents.createAdditionalTreesForForestSuccess({ customerTrees: expectedCustomerTrees });

    const newState = wbsReducer(initialState, action);

    expect(newState.customerTrees).toEqual(expectedCustomerTrees);
  });

  it('setCustomerTrees action should set customerTrees', () => {
    const expectedCustomerTrees = [<any>{ forestId: 'id', treeId: 'tree123' }];
    const action = HcuiWbsEvents.setCustomerTrees({ customerTrees: expectedCustomerTrees });

    const newState = wbsReducer(initialState, action);

    expect(newState.customerTrees).toEqual(expectedCustomerTrees);
  });

  it('checkForCustomerWbsForest action should clear customerForest, customerTrees and additionalTreesToCreate', () => {
    const initialState: WbsState = <any>{
      customerForest: 'test',
      customerTrees: [<any>{ forestId: 'id', treeId: 'tree123' }],
      additionalTreesToCreate: [{ treeId: 'testTree1', treeName: 'Tree 1' }],
    };
    const action = WbsActions.checkForCustomerWbsForest({ referenceTreeIdNameList: [] });

    const newState = wbsReducer(initialState, action);

    expect(newState.customerForest).toBeNull();
    expect(newState.customerTrees).toEqual([]);
    expect(newState.additionalTreesToCreate).toEqual([]);
  });

  it('updateWbsForestAndTrees action should set customerForest, customerTrees and additionalTreesToCreate in state', () => {
    const initialState: WbsState = <any>{
      customerForest: null,
      customerTrees: [],
      additionalTreesToCreate: [],
    };
    const expectedForestId = '1234';
    const expectedCustomerTrees = [<any>{}];
    const expectedAdditionalTreesToCreate = [
      { treeId: 'testTree1', treeName: 'Tree 1' },
      { treeId: 'testTree2', treeName: 'Tree 2' },
    ];

    const action = WbsActions.checkAdditionalTreesForForest({
      forestId: expectedForestId,
      existingTrees: expectedCustomerTrees,
      additionalTreeIdNameList: expectedAdditionalTreesToCreate,
    });

    const newState = wbsReducer(initialState, action);

    expect(newState.customerForest).toEqual(expectedForestId);
    expect(newState.customerTrees).toEqual(expectedCustomerTrees);
    expect(newState.additionalTreesToCreate).toEqual(expectedAdditionalTreesToCreate);
  });

  it('bulkUpdateNodes action should set isWbsUpdateInProgress to true in state ', () => {
    const nodes: WbsNode[] = [
      <any>{
        forestId: 'testForestId',
        treeId: 'testTreeId',
        nodeName: 'Level 1',
      },
    ];
    const action = WbsActions.bulkUpdateNodes({ nodes: nodes, forestId: 'testForestId', treeId: 'testTreeId' });
    const newState = wbsReducer(initialState, action);

    expect(newState.isWbsUpdateInProgress).toEqual(true);
  });

  describe('bulkUpdateNodesSuccess', () => {
    it('bulkUpdateNodesSuccess action should update activeNodes, deletedNodes, suggestedTags and set isWbsUpdateInProgress to false in state ', () => {
      const forestId = 'testForestId';
      const treeId = 'testTreeId';
      const nodesToUpdate: WbsNode[] = [
        {
          id: '11',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Area 3',
          deleted: false,
        },
        {
          id: '12',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Level 1',
          deleted: true,
        },
        {
          id: '3',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Area 3',
          deleted: true,
        },
        {
          id: '1',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Area 2',
          deleted: false,
          isDefaultNodeCopy: false,
        },
      ];

      const oldActiveNodes: WbsNode[] = [
        {
          id: '3',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Area 3',
          deleted: false,
        },
        {
          id: '2',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Area 3',
          deleted: false,
        },
        {
          id: '1',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Area 2',
          deleted: false,
          isDefaultNodeCopy: false,
        },
      ];

      const oldDeletedNodes: WbsNode[] = [
        {
          id: '13',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'testNodeNameDeleted',
          deleted: true,
        },
      ];
      const initialSuggestedTags = [
        {
          id: '1',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Area 2',
          deleted: false,
          isDefaultNodeCopy: false,
        },
        {
          id: '3',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Area 3',
          deleted: false,
        },
      ];
      const expectedActivatedNodes: WbsNode[] = [oldActiveNodes[1], nodesToUpdate[0], oldActiveNodes[2]];
      const expectedDeletedNodes: WbsNode[] = [...oldDeletedNodes, nodesToUpdate[1], nodesToUpdate[2]];
      const expectedSuggestedTags: WbsNode[] = [initialSuggestedTags[0]];

      const initialState: WbsState = <any>{
        activeNodes: oldActiveNodes,
        deletedNodes: oldDeletedNodes,
        defaultNodeCopies: [],
        suggestedTags: initialSuggestedTags,
      };
      const action = WbsActions.bulkUpdateNodesSuccess({
        nodes: nodesToUpdate,
        defaultDeletedNodes: [],
        forestId: forestId,
        treeId: treeId,
      });

      const newState = wbsReducer(initialState, action);

      expect(newState.activeNodes).toEqual(expectedActivatedNodes);
      expect(newState.deletedNodes).toEqual(expectedDeletedNodes);
      expect(newState.isWbsUpdateInProgress).toEqual(false);
      expect(newState.suggestedTags).toEqual(expectedSuggestedTags);
    });

    it('bulkUpdateNodesSuccess action should set defaultNodeCopies and isWbsUpdateInProgress to false in state ', () => {
      const forestId = 'testForestId';
      const treeId = 'testTreeId';
      const nodesToUpdate: WbsNode[] = [
        {
          id: '10',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Sanitary Vent',
          deleted: true,
          isDefaultNodeCopy: true,
        },
      ];

      const oldDefaultNodeCopies: WbsNode[] = [
        {
          id: '11',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'defaultNode',
          deleted: true,
          isDefaultNodeCopy: true,
        },
      ];

      const oldActiveNodes: WbsNode[] = [
        {
          id: '1',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Area 2',
          deleted: false,
          isDefaultNodeCopy: false,
        },
      ];

      const expectedDefaultNodeCopies: WbsNode[] = [...oldDefaultNodeCopies, nodesToUpdate[0]];

      const initialState: WbsState = <any>{
        activeNodes: oldActiveNodes,
        deletedNodes: [],
        defaultNodeCopies: oldDefaultNodeCopies,
      };
      const action = WbsActions.bulkUpdateNodesSuccess({
        nodes: nodesToUpdate,
        defaultDeletedNodes: [],
        forestId: forestId,
        treeId: treeId,
      });
      const newState = wbsReducer(initialState, action);

      expect(newState.defaultNodeCopies).toEqual(expectedDefaultNodeCopies);
      expect(newState.isWbsUpdateInProgress).toEqual(false);
    });
  });

  describe('bulkUpdateDefaultNodesSuccess', () => {
    it('bulkUpdateDefaultNodesSuccess action should update activeNodes, deletedNodes, suggestedTags and set isWbsUpdateInProgress to false in state ', () => {
      const forestId = 'testForestId';
      const treeId = 'testTreeId';
      const nodesToUpdate: WbsNode[] = [
        {
          id: '3',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Area 3',
          deleted: true,
        },
        {
          id: '12',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Level 1',
          deleted: true,
        },
        {
          id: '1',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Area 2',
          deleted: false,
          isDefaultNodeCopy: false,
        },
      ];

      const oldActiveNodes: WbsNode[] = [
        {
          id: '3',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Area 3',
          deleted: false,
        },
        {
          id: '2',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Area 3',
          deleted: false,
        },
        {
          id: '1',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Area 2',
          deleted: false,
          isDefaultNodeCopy: false,
        },
      ];

      const oldDeletedNodes: WbsNode[] = [
        {
          id: '13',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'testNodeNameDeleted',
          deleted: true,
        },
      ];
      const initialSuggestedTags = [
        {
          id: '3',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Area 3',
          deleted: false,
        },
      ];
      const expectedActivatedNodes: WbsNode[] = [oldActiveNodes[1], nodesToUpdate[2]];
      const expectedDeletedNodes: WbsNode[] = [...oldDeletedNodes, nodesToUpdate[0], nodesToUpdate[1]];
      const expectedSuggestedTags: WbsNode[] = [];

      const initialState: WbsState = <any>{
        activeNodes: oldActiveNodes,
        deletedNodes: oldDeletedNodes,
        defaultNodeCopies: [],
        suggestedTags: initialSuggestedTags,
      };
      const action = WbsActions.bulkUpdateDefaultNodesSuccess({
        nodes: nodesToUpdate,
      });

      const newState = wbsReducer(initialState, action);

      expect(newState.activeNodes).toEqual(expectedActivatedNodes);
      expect(newState.deletedNodes).toEqual(expectedDeletedNodes);
      expect(newState.isWbsUpdateInProgress).toEqual(false);
      expect(newState.suggestedTags).toEqual(expectedSuggestedTags);
    });

    it('bulkUpdateDefaultNodesSuccess action should set defaultNodeCopies and isWbsUpdateInProgress to false in state ', () => {
      const forestId = 'testForestId';
      const treeId = 'testTreeId';
      const nodesToUpdate: WbsNode[] = [
        {
          id: '10',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Sanitary Vent',
          deleted: true,
          isDefaultNodeCopy: true,
        },
      ];

      const oldDefaultNodeCopies: WbsNode[] = [
        {
          id: '11',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'defaultNode',
          deleted: true,
          isDefaultNodeCopy: true,
        },
      ];
      const oldActiveNodes: WbsNode[] = [
        {
          id: '1',
          forestId: forestId,
          treeId: treeId,
          nodeName: 'Area 2',
          deleted: false,
          isDefaultNodeCopy: false,
        },
      ];

      const expectedDefaultNodeCopies: WbsNode[] = [...oldDefaultNodeCopies, nodesToUpdate[0]];

      const initialState: WbsState = <any>{
        activeNodes: oldActiveNodes,
        deletedNodes: [],
        defaultNodeCopies: oldDefaultNodeCopies,
      };
      const action = WbsActions.bulkUpdateDefaultNodesSuccess({
        nodes: nodesToUpdate,
      });
      const newState = wbsReducer(initialState, action);

      expect(newState.defaultNodeCopies).toEqual(expectedDefaultNodeCopies);
      expect(newState.isWbsUpdateInProgress).toEqual(false);
    });
  });

  it('setSuggestedTags action should set suggestedTags in state', () => {
    const initialState: WbsState = {
      suggestedTags: [],
    } as any;
    const newNodesExtended: WbsNodeExtended[] = [{ id: '10' }, { id: '20' }] as WbsNodeExtended[];

    const action = WbsActions.setSuggestedTags({ wbsNodesExtended: newNodesExtended });
    const newState = wbsReducer(initialState, action);

    expect(newState.suggestedTags).toEqual(newNodesExtended);
  });

  it('setSelectedTags action should set selectedTags in state', () => {
    const initialState: WbsState = {
      selectedTags: [],
    } as any;
    const newNodesExtended: WbsNodeExtended[] = [{ id: '10' }, { id: '20' }] as WbsNodeExtended[];

    const action = WbsActions.setSelectedTags({ wbsNodesExtended: newNodesExtended });
    const newState = wbsReducer(initialState, action);

    expect(newState.selectedTags).toEqual(newNodesExtended);
  });

  it('categorySelected action should set selectedCategory in state', () => {
    const initialState: WbsState = {
      selectedCategory: null,
    } as any;
    const expectedSelectedCategory = {
      id: '1',
      name: 'Area',
      treeName: 'wbs3',
      forestId: 'forestId',
      industry: Industry.Electrical,
    };

    const action = WbsActions.categorySelected({ category: expectedSelectedCategory });
    const newState = wbsReducer(initialState, action);

    expect(newState.selectedCategory).toEqual(expectedSelectedCategory);
  });
});
