import { initialState, wbsReducer, WbsState } from './wbs.reducer';
import * as WbsActions from './wbs.actions';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { DiscriminatorIndustry, Tier, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { using } from 'jasmine-test-cases';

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
        industry: DiscriminatorIndustry.Electrical,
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

  it('should clear activeNodes, deletedNodes and set nodesLoaded to false on loadNodes action', () => {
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

      const action = WbsActions.loadNodesSuccess({ payload: [...activeNodes, ...deletedNodes] });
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

      const action = WbsActions.loadNodesSuccess({ payload: [...defaultNodeCopies] });
      const newState = wbsReducer(initialState, action);

      expect(newState.defaultNodeCopies).toEqual(defaultNodeCopies);
      expect(newState.nodesLoaded).toEqual(true);
    });
  });

  it('prepareNodeCreation action should clear lastCreatedNode', () => {
    const initialState: WbsState = <any>{ activeNodes: [], lastCreatedNode: { id: 'id' }, treeid: 'tree123' };
    const action = WbsActions.prepareNodeCreation(<any>{});

    const newState = wbsReducer(initialState, action);

    expect(newState.lastCreatedNode).toBeNull();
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
    expect(newState.lastUsedNode).toEqual(node);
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
    expect(newState.lastUsedNode).toEqual(node);
    expect(newState.deletedNodes.length).toBe(expectedDeletedNodes.length);
    expect(newState.deletedNodes).toEqual(expectedDeletedNodes);
  });

  it('wbsError action should clear lastCreatedNode', () => {
    const initialState: WbsState = <any>{ nodes: [], lastCreatedNode: { id: 'id' } };
    const action = WbsActions.wbsError();

    const newState = wbsReducer(initialState, action);

    expect(newState.lastCreatedNode).toBeNull();
  });

  it('wbsSetupError action should clear lastCreatedNode', () => {
    const initialState: WbsState = <any>{ nodes: [], lastCreatedNode: { id: 'id', treeid: 'tree123' } };
    const action = WbsActions.wbsSetupError({ message: '', error: '' });

    const newState = wbsReducer(initialState, action);

    expect(newState.lastCreatedNode).toBeNull();
  });

  it('createAdditionalTreesForForestSuccess action should set customerTrees', () => {
    const expectedCustomerTrees = [<any>{ forestId: 'id', treeId: 'tree123' }];
    const action = WbsActions.createAdditionalTreesForForestSuccess({ customerTrees: expectedCustomerTrees });

    const newState = wbsReducer(initialState, action);

    expect(newState.customerTrees).toEqual(expectedCustomerTrees);
  });

  it('setCustomerTrees action should set customerTrees', () => {
    const expectedCustomerTrees = [<any>{ forestId: 'id', treeId: 'tree123' }];
    const action = WbsActions.setCustomerTrees({ customerTrees: expectedCustomerTrees });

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

  it('setLastUsedNode action should set lastUsedNode in state', () => {
    const initialState: WbsState = <any>{
      lastUsedNode: null,
    };
    const expectedNode: WbsNode = <any>{ nodeName: 'testNode' };
    const action = WbsActions.setLastUserWbsNode({ node: expectedNode });

    const newState = wbsReducer(initialState, action);

    expect(newState.lastUsedNode).toEqual(expectedNode);
  });

  it('resetLastUsedNode action should set lastUsedNode in state', () => {
    const initialState: WbsState = <any>{
      lastUsedNode: <any>{ nodeName: 'testNode' },
    };
    const action = WbsActions.resetLastUserWbsNode();

    const newState = wbsReducer(initialState, action);

    expect(newState.lastUsedNode).toEqual(null);
  });

  using
    .cases([true, false])
    .it(
      "should open or hide the manage wbs slider based on toggleManageWbsSlider action's payload",
      (payload: boolean) => {
        const action = WbsActions.toggleManageWbsSlider({ isOpened: payload });
        const newState = wbsReducer(initialState, action);

        expect(newState).toBeDefined();
        expect(newState.isManageWbsSliderOpened).toBe(payload);
      }
    );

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

    const action = WbsActions.updateWbsForestAndTrees({
      forestId: expectedForestId,
      existingTrees: expectedCustomerTrees,
      additionalTreeIdNameList: expectedAdditionalTreesToCreate,
    });

    const newState = wbsReducer(initialState, action);

    expect(newState.customerForest).toEqual(expectedForestId);
    expect(newState.customerTrees).toEqual(expectedCustomerTrees);
    expect(newState.additionalTreesToCreate).toEqual(expectedAdditionalTreesToCreate);
  });

  it('bulkUpdateNodes action should set isManageWbsSliderOpened to true in state ', () => {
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
    it('bulkUpdateNodesSuccess action should set activeNodes, deletedNodes and isWbsUpdateInProgress to false in state ', () => {
      const forestId = 'testForestId';
      const treeId = 'testTreeId';
      const nodesToUpdate: WbsNode[] = [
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

      const expectedActivatedNodes: WbsNode[] = [...oldActiveNodes];
      const expectedDeletedNodes: WbsNode[] = [...oldDeletedNodes, nodesToUpdate[0]];

      const initialState: WbsState = <any>{
        activeNodes: oldActiveNodes,
        deletedNodes: oldDeletedNodes,
        defaultNodeCopies: [],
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

      const expectedDefaultNodeCopies: WbsNode[] = [...oldDefaultNodeCopies, nodesToUpdate[0]];

      const initialState: WbsState = <any>{
        activeNodes: [],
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
    it('bulkUpdateDefaultNodesSuccess action should set activeNodes, deletedNodes and isWbsUpdateInProgress to false in state ', () => {
      const forestId = 'testForestId';
      const treeId = 'testTreeId';
      const nodesToUpdate: WbsNode[] = [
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

      const expectedActivatedNodes: WbsNode[] = [...oldActiveNodes];
      const expectedDeletedNodes: WbsNode[] = [...oldDeletedNodes, nodesToUpdate[0]];

      const initialState: WbsState = <any>{
        activeNodes: oldActiveNodes,
        deletedNodes: oldDeletedNodes,
        defaultNodeCopies: [],
      };
      const action = WbsActions.bulkUpdateDefaultNodesSuccess({
        nodes: nodesToUpdate,
      });

      const newState = wbsReducer(initialState, action);

      expect(newState.activeNodes).toEqual(expectedActivatedNodes);
      expect(newState.deletedNodes).toEqual(expectedDeletedNodes);
      expect(newState.isWbsUpdateInProgress).toEqual(false);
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

      const expectedDefaultNodeCopies: WbsNode[] = [...oldDefaultNodeCopies, nodesToUpdate[0]];

      const initialState: WbsState = <any>{
        activeNodes: [],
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

  it('setLastUsedWorkBreakdownsSuccess action should set lastUsedWorkBreakdowns in state', () => {
    const initialState: WbsState = <any>{
      lastUsedWorkBreakdowns: null,
    };
    const expectedNodes: WbsNode[] = [
      {
        id: '10',
        forestId: 'forestId_1',
        treeId: 'treeId_1',
        nodeName: 'Sanitary Vent',
      },
      {
        id: '20',
        forestId: 'forestId_2',
        treeId: 'treeId_2',
        nodeName: 'Wbs2',
      },
    ];

    const action = WbsActions.setLastUsedWorkBreakdownsSuccess({ wbsNodes: expectedNodes });

    const newState = wbsReducer(initialState, action);

    expect(newState.lastUsedWorkBreakdowns).toEqual(expectedNodes);
  });

  it('resetUsedWorkBreakdowns action should reset the lastUsedWorkBreakdowns in state', () => {
    const initialNodes: WbsNode[] = [
      {
        id: '10',
        forestId: 'forestId_1',
        treeId: 'treeId_1',
        nodeName: 'Sanitary Vent',
      },
      {
        id: '20',
        forestId: 'forestId_2',
        treeId: 'treeId_2',
        nodeName: 'Wbs2',
      },
    ];
    const initialState: WbsState = <any>{
      lastUsedWorkBreakdowns: initialNodes,
    };
    const action = WbsActions.resetUsedWorkBreakdowns();

    const newState = wbsReducer(initialState, action);

    expect(newState.lastUsedWorkBreakdowns).toEqual([]);
  });
});
