import { wbsQuery } from './wbs.selectors';
import { DiscriminatorIndustry, Tier, WbsNode } from '@hcworkspace/data-models/estimate-models';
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
      tier: Tier.Base,
      color: 'red',
    },
    {
      forestId: 'testForest2',
      id: '4567',
      industry: DiscriminatorIndustry.Mechanical,
      region: 'US',
      treeId: '3',
      treeName: 'Work Breakdown',
      tier: Tier.Base,
      color: 'blue',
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
        defaultNodeCopies: [<any>{ id: '2', nodeName: 'defaultTestNode', deleted: true }],
        lastUsedWorkBreakdowns: [<any>{ nodeName: 'lastUsedNode' }]
      },
    };
  });

  it('getAllWbsReferenceData should return the current wbsReferenceDataList', () => {
    const result = wbsQuery.getAllWbsReferenceData(storeState);
    expect(result).toEqual(wbsReferenceDataStub);
  });

  it('getWbsReferenceDataTree should return null when a tree is not found by provided region, industry, tier and treeName', () => {
    const emptyRefDataState = {
      workBreakdownStructures: {
        customerHasWbsForest: false,
      },
    };
    const result = wbsQuery.getWbsReferenceDataTree(emptyRefDataState, {
      region: 'UK',
      industry: 'Electrical',
      tier: Tier.Base,
      treeName: 'testTree',
    });
    expect(result).toBeNull();
  });

  it('getWbsReferenceDataTree should return a WbsReferenceData object by provided region, industry, tier and treeName', () => {
    const treeName = 'Work Breakdown';
    const result = wbsQuery.getWbsReferenceDataTree(storeState, {
      region: 'US',
      industry: 'Mechanical',
      tier: Tier.Base,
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

  it('getWbsByRegionTier should return a WbsReferenceData list by provided region and tier', () => {
    const tier = Tier.Pro;
    const region = 'US';
    const expectedwbsReferenceDataList: WbsReferenceData[] = [
      <any>{
        forestId: 'testForest',
        id: '1234',
        industry: DiscriminatorIndustry.Electrical,
        region: region,
        treeId: '1',
        treeName: 'treeName',
        tier: tier,
      },
    ];

    const storeState = {
      workBreakdownStructures: <any>{
        wbsReferenceDataList: expectedwbsReferenceDataList,
      },
    };

    const result = wbsQuery.getWbsByRegionTier(storeState, {
      region: region,
      tier: tier,
    });

    expect(result).toBeTruthy();
    expect(result.length).toEqual(1);
    expect(result).toEqual(expectedwbsReferenceDataList);
  });

  it('getWbsByRegionTier should return null when a tree is not found by provided region and tier', () => {
    const emptyRefDataState = {
      workBreakdownStructures: {},
    };

    const result = wbsQuery.getWbsByRegionTier(emptyRefDataState, {
      region: 'UK',
      tier: Tier.Pro,
    });
    expect(result).toBeNull();
  });

  it('getWbsByIndustryRegionTier should return a WbsReferenceData list by provided region, industry and tier', () => {
    const tier = Tier.Pro;
    const region = 'US';
    const industry = 'Electrical';
    const expectedwbsReferenceDataList: WbsReferenceData[] = [
      <any>{
        forestId: 'testForest',
        id: '1234',
        industry: industry,
        region: region,
        treeId: '1',
        treeName: 'treeName',
        tier: tier,
      },
    ];

    const storeState = {
      workBreakdownStructures: <any>{
        wbsReferenceDataList: expectedwbsReferenceDataList,
      },
    };

    const result = wbsQuery.getWbsByIndustryRegionTier(storeState, <any>{
      region: region,
      industry: industry,
      tier: tier,
    });

    expect(result).toBeTruthy();
    expect(result.length).toEqual(1);
    expect(result).toEqual(expectedwbsReferenceDataList);
  });

  it('getWbsByIndustryRegionTier should return an empty list when a tree is not found by provided region, industry and tier', () => {
    const emptyRefDataState = {
      workBreakdownStructures: {},
    };

    const result = wbsQuery.getWbsByIndustryRegionTier(emptyRefDataState, <any>{
      region: 'UK',
      industry: 'Electrical',
      tier: Tier.Pro,
    });
    expect(result).toEqual([]);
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
            defaultNodeCopies: [<any>{ id: '2', nodeName: 'defaultTestNode', deleted: true }],
          },
        },
        [<any>{ id: '2', nodeName: 'defaultTestNode', deleted: true }],
      ],
      [<any>{ workBreakdownStructures: { defaultNodeCopies: undefined } }, []]
    )
    .it('getDefaultNodeCopies should return the default nodes copies from state', (store, expectedResult) => {
      const result = wbsQuery.getDefaultNodeCopies(store);
      expect(result).toEqual(expectedResult);
    });

  it('getFilteredActiveNodes should return the active nodes from state by filtering the nodes that are default nodes copies marked as deleted', () => {
    const result = wbsQuery.getFilteredActiveNodes(storeState);
    expect(result).toEqual([<any>{ id: '1', nodeName: 'activeTestNode' }]);
  });

  it('getLastUsedWorkBreakdowns() should return the current lastUsedWorkBreakdowns', () => {
    const result = wbsQuery.getLastUsedWorkBreakdowns(storeState);
    expect(result).toEqual([<any>{ nodeName: 'lastUsedNode' }]);
  });
  
  it('getTreeIdColors should return a WbsReferenceData list by provided treeIds', () => {
    const wbsReferenceDataList: WbsReferenceData[] = [
      <any>{
        treeId: '1',
        treeName: 'treeName1',
        color: 'red',        
      },
      <any>{
        treeId: '2',
        treeName: 'treeName2',
        color: 'blue',        
      },
      <any>{
        treeId: '3',
        treeName: 'treeName3',
        color: 'green',        
      },
    ];

    const expectedwbsReferenceDataList = [
      <any>{
        treeId: '1',
        color: 'red',        
      },
      <any>{
        treeId: '2',
        color: 'blue',        
      }
    ];

    const storeState = {
      workBreakdownStructures: <any>{
        wbsReferenceDataList: wbsReferenceDataList,
      },
    };

    const result = wbsQuery.getTreeIdColors(storeState, <any>{
      treeIds: ['1','2']
    });

    expect(result).toBeTruthy();
    expect(result.length).toEqual(2);
    expect(result).toEqual(expectedwbsReferenceDataList);
  });

  it('getTreeIdColors should return an empty list when no tree is found by provided treeIds', () => {
    const emptyRefDataState = {
      workBreakdownStructures: {},
    };

    const result = wbsQuery.getTreeIdColors(emptyRefDataState, <any>{
      treeIds: ['1','2']
    });
    expect(result).toEqual([]);
  });
});
