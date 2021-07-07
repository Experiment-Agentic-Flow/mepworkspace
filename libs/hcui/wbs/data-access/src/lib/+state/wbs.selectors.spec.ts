import { wbsQuery } from './wbs.selectors';
import { DiscriminatorIndustry, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { WbsReferenceData } from './../models/wbsReferenceData';
import { WbsState } from './wbs.reducer';
import { using } from 'jasmine-test-cases';

describe('Wbs Selectors', () => {
  let storeState: {
    workBreakdownStructures: WbsState;
  };
  const wbsReferenceDataStub: WbsReferenceData[] = [
    {
      forestId: 'testForest',
      id: '1234',
      industry: DiscriminatorIndustry.Electrical,
      region: 'US',
      treeId: '1',
      treeName: 'FirstTestTree',
    },
    {
      forestId: 'testForest2',
      id: '4567',
      industry: DiscriminatorIndustry.Mechanical,
      region: 'US',
      treeId: '3',
      treeName: 'Work Breakdown',
    },
  ];
  const wbsNode: WbsNode = {
    id: 'nodeId123',
    treeId: 'treeId123',
    forestId: 'forestId123',
    nodeName: 'name Level 1',
  };

  beforeEach(() => {
    storeState = {
      workBreakdownStructures: {
        wbsReferenceDataList: wbsReferenceDataStub,
        activeNodes: [<any>{ id: '1', nodeName: 'activeTestNode' }, <any>{ id: '2', nodeName: 'defaultTestNode' }],
        deletedNodes: [<any>{ nodeName: 'deletedTestNode' }],
        lastCreatedNode: wbsNode,
        customerForest: 'customer_forest',
        customerTrees: [],
        nodesLoaded: true,
        additionalTreesToCreate: [],
        lastUsedNode: <any>{ nodeName: 'testNode' },
        isManageWbsSliderOpened: false,
        isWbsUpdateInProgress: false,
        defaultNodesCopies: [<any>{ id: '2', nodeName: 'defaultTestNode', deleted: true }],
      },
    };
  });

  it('getAllWbsReferenceData should return the current wbsReferenceDataList', () => {
    const result = wbsQuery.getAllWbsReferenceData(storeState);
    expect(result).toEqual(wbsReferenceDataStub);
  });

  it('getWbsByRegionIndustryName should return null when a tree is not found by provided region, industry and treeName', () => {
    const emptyRefDataState = {
      workBreakdownStructures: {
        customerHasWbsForest: false,
      },
    };
    const result = wbsQuery.getWbsByRegionIndustryName(emptyRefDataState, {
      region: 'UK',
      industry: 'Electrical',
      treeName: 'testTree',
    });
    expect(result).toBeNull();
  });

  it('getWbsByRegionIndustryName should return a WbsReferenceData object by provided region, industry and treeName', () => {
    const treeName = 'Work Breakdown';
    const result = wbsQuery.getWbsByRegionIndustryName(storeState, {
      region: 'US',
      industry: 'Mechanical',
      treeName: treeName,
    });

    expect(result).toBeTruthy();
    expect(result.treeName).toEqual(treeName);
    expect(result.forestId).toEqual('testForest2');
    expect(result.id).toEqual('4567');
  });

  using
    .cases(
      [
        <any>{
          workBreakdownStructures: <any>{
            activeNodes: [<any>{ id: '1', nodeName: 'activeTestNode' }, <any>{ id: '2', nodeName: 'defaultTestNode' }],
          },
        },
        [<any>{ id: '1', nodeName: 'activeTestNode' }, <any>{ id: '2', nodeName: 'defaultTestNode' }],
      ],
      [<any>{ workBreakdownStructures: <any>{ activeNodes: undefined } }, []]
    )
    .it('getActiveNodes should return the active nodes from state', (store, expectedResult) => {
      const result = wbsQuery.getActiveNodes(store);
      expect(result).toEqual(expectedResult);
    });

  it('getLastCreatedNode should return the last created node from state', () => {
    const result = wbsQuery.getLastCreatedNode(storeState);
    expect(result).toEqual(wbsNode);
  });

  it('getWbsByRegionName should return a WbsReferenceData list by provided region and treeName', () => {
    const treeName = 'Work Breakdown';
    const expectedwbsReferenceDataList = [
      <any>{
        forestId: 'testForest',
        id: '1234',
        industry: DiscriminatorIndustry.Electrical,
        region: 'US',
        treeId: '1',
        treeName: treeName,
      },
    ];

    const storeState = {
      workBreakdownStructures: <any>{
        wbsReferenceDataList: expectedwbsReferenceDataList,
      },
    };

    const result = wbsQuery.getWbsByRegionName(storeState, {
      region: 'US',
      treeName: treeName,
    });

    expect(result).toBeTruthy();
    expect(result.length).toEqual(1);
    expect(result).toEqual(expectedwbsReferenceDataList);
  });

  it('getWbsByRegionName should return null when a tree is not found by provided region and treeName', () => {
    const emptyRefDataState = {
      workBreakdownStructures: {
        customerHasWbsForest: false,
      },
    };
    const result = wbsQuery.getWbsByRegionName(emptyRefDataState, {
      region: 'UK',
      treeName: 'testTree',
    });
    expect(result).toBeNull();
  });

  it('getForestId should return the forest id from state', () => {
    const result = wbsQuery.getForestId(storeState);
    expect(result).toEqual('customer_forest');
  });

  it('getNodesLoaded should return if the nodes are loaded', () => {
    const result = wbsQuery.getNodesLoaded(storeState);
    expect(result).toEqual(true);
  });

  it('getAdditionalTreesToCreate should return the additional trees to create', () => {
    const result = wbsQuery.getAdditionalTreesToCreate(storeState);
    expect(result).toEqual([]);
  });

  it('getLastUsedNode should return the last used node from state', () => {
    const result = wbsQuery.getLastUsedNode(storeState);
    expect(result).toEqual(<any>{ nodeName: 'testNode' });
  });

  it("getIsManageWbsSliderOpened() should return the current 'isManageWbsSliderOpened' status", () => {
    const storeState = { workBreakdownStructures: { isManageWbsSliderOpened: true } };

    const result = wbsQuery.getIsManageWbsSliderOpened(storeState);

    expect(result).toBe(true);
  });

  it("getIsWbsUpdateInProgress() should return the current 'isWbsUpdateInProgress' status", () => {
    const storeState = { workBreakdownStructures: { isWbsUpdateInProgress: true } };

    const result = wbsQuery.getIsWbsUpdateInProgress(storeState);

    expect(result).toBe(true);
  });

  it('getDeletedNodes should return the deleted nodes from state', () => {
    const result = wbsQuery.getDeletedNodes(storeState);
    expect(result).toEqual([<any>{ nodeName: 'deletedTestNode' }]);
  });

  using
    .cases(
      [
        <any>{
          workBreakdownStructures: <any>{
            defaultNodesCopies: [<any>{ id: '2', nodeName: 'defaultTestNode', deleted: true }],
          },
        },
        [<any>{ id: '2', nodeName: 'defaultTestNode', deleted: true }],
      ],
      [<any>{ workBreakdownStructures: { defaultNodesCopies: undefined } }, []]
    )
    .it('getDefaultNodesCopies should return the default nodes copies from state', (store, expectedResult) => {
      const result = wbsQuery.getDefaultNodesCopies(store);
      expect(result).toEqual(expectedResult);
    });

  it('getFilteredActiveNodes should return the active nodes from state by filtering the nodes that are default nodes copies marked as deleted', () => {
    const result = wbsQuery.getFilteredActiveNodes(storeState);
    expect(result).toEqual([<any>{ id: '1', nodeName: 'activeTestNode' }]);
  });
});
