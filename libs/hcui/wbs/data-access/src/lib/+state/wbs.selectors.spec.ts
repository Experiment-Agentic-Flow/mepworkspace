import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Tier, WbsNode } from '@hcworkspace/hcui/wbs/model';
import { using } from 'jasmine-test-cases';
import { WbsReferenceData } from './../models/wbsReferenceData';
import { WbsState } from './wbs.reducer';
import { wbsQuery } from './wbs.selectors';
import { WbsTreeResponse } from '../models/wbsTreeResponse';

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
        selectedNodesExtended: [],
        additionalTreesToCreate: [],
        isWbsUpdateInProgress: false,
        defaultNodeCopies: [<any>{ id: '2', nodeName: 'defaultTestNode', deleted: true }],
        selectedCategory: <any>{}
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

  it('getSelectedNodesExtended should return if the nodes are loaded', () => {
    const result = wbsQuery.getSelectedNodesExtended(storeState);
    expect(result).toEqual([]);
  });

  it('getAdditionalTreesToCreate should return the additional trees to create', () => {
    const result = wbsQuery.getAdditionalTreesToCreate(storeState);
    expect(result).toEqual([]);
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

  it('getTreeIdColors should return a list with the treeId and color', () => {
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

    const treeIdColorPairList = [
      <any>{
        treeId: '1',
        color: 'red',
      },
      <any>{
        treeId: '2',
        color: 'blue',
      },
    ];

    const storeState = {
      workBreakdownStructures: <any>{
        wbsReferenceDataList: wbsReferenceDataList,
      },
    };

    const result = wbsQuery.getTreeIdColors(storeState, <any>{
      treeIds: ['1', '2'],
    });

    expect(result).toBeTruthy();
    expect(result.length).toEqual(2);
    expect(result).toEqual(treeIdColorPairList);
  });

  it('getTreeIdColors should return an empty list when no tree is found by provided treeIds', () => {
    const emptyRefDataState = {
      workBreakdownStructures: {},
    };

    const result = wbsQuery.getTreeIdColors(emptyRefDataState, <any>{
      treeIds: ['1', '2'],
    });
    expect(result).toEqual([]);
  });

  it('getSelectedCategory should return the selectedCategory from state', () => {
    const expectedSelectedCategory = { id: '1', name: 'Area', treeName: 'wbs3', forestId: 'forestId', industry: DiscriminatorIndustry.Electrical };
    const storeState = {
      workBreakdownStructures: { selectedCategory: expectedSelectedCategory },
    };

    const result = wbsQuery.getSelectedCategory(storeState);

    expect(result).toEqual(expectedSelectedCategory);
  });

  it('getTagsForCategory should return the tagsForCategory from state', () => {
    const expectedCustomerTrees = [<WbsTreeResponse>{ id: '1', name: 'tree1', forestId: 'forestId' }];
    const storeState = {
      workBreakdownStructures: { customerTrees: expectedCustomerTrees },
    };

    const result = wbsQuery.getCustomerTrees(storeState);

    expect(result).toEqual(expectedCustomerTrees);
  });

  it('getWbsByRegion should return a WbsReferenceData list by provided region', () => {
    const region = 'US';
    const expectedwbsReferenceDataList: WbsReferenceData[] = [
      <any>{
        forestId: 'testForest',
        id: '1234',
        industry: DiscriminatorIndustry.Electrical,
        region: region,
        treeId: '1',
        treeName: 'treeName1',
        tier: Tier.Base,
      },
      <any>{
        forestId: 'testForest',
        id: '67889',
        industry: DiscriminatorIndustry.Electrical,
        region: region,
        treeId: '1',
        treeName: 'treeName2',
        tier: Tier.Pro,
      },
    ];

    const storeState = {
      workBreakdownStructures: <any>{
        wbsReferenceDataList: expectedwbsReferenceDataList,
      },
    };

    const result = wbsQuery.getWbsByRegion(storeState, {
      region: region
    });

    expect(result).toBeTruthy();
    expect(result.length).toEqual(2);
    expect(result).toEqual(expectedwbsReferenceDataList);
  });

  it('getWbsByRegion should return null when a tree is not found by provided region and tier', () => {
    const emptyRefDataState = {
      workBreakdownStructures: {},
    };

    const result = wbsQuery.getWbsByRegion(emptyRefDataState, {
      region: 'UK',
    });
    expect(result).toBeNull();
  });
});
