import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Tier, WbsNode } from '@hcworkspace/hcui/wbs/model';
import { WbsReferenceData } from './../models/wbsReferenceData';
import { WbsState } from './wbs.reducer';
import { wbsQuery } from './wbs.selectors';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { SortingService } from '@hcworkspace/shared/utilities/sorting';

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
        selectedTagsForMultipleDuplicate: [],
        additionalTreesToCreate: [],
        isWbsUpdateInProgress: false,
        defaultNodeCopies: [<any>{ id: '2', nodeName: 'defaultTestNode', deleted: true }],
        selectedCategory: <any>{},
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

  const cases = [
    {
      store: <any>{
        workBreakdownStructures: <any>{
          activeNodes: [<any>{ id: '1', nodeName: 'activeTestNode' }, <any>{ id: '2', nodeName: 'defaultTestNode' }],
        },
      },
      expectedResult: [<any>{ id: '1', nodeName: 'activeTestNode' }, <any>{ id: '2', nodeName: 'defaultTestNode' }],
    },
    {
      store: <any>{ workBreakdownStructures: <any>{ activeNodes: undefined } },
      expectedResult: [],
    },
  ];
  cases.forEach((testData) => {
    it('getActiveNodes should return the active nodes from state', () => {
      const result = wbsQuery.getActiveNodes(testData.store);
      expect(result).toEqual(testData.expectedResult);
    });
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

  it('selectedTagsForMultipleDuplicate should return if the nodes are loaded', () => {
    const result = wbsQuery.getSelectedTagsForMultipleDuplicate(storeState);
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

  const nodeCopiesCases = [
    {
      store: <any>{
        workBreakdownStructures: <any>{
          defaultNodeCopies: [<any>{ id: '2', nodeName: 'defaultTestNode', deleted: true }],
        },
      },
      expectedResult: [<any>{ id: '2', nodeName: 'defaultTestNode', deleted: true }],
    },
    {
      store: <any>{ workBreakdownStructures: { defaultNodeCopies: undefined } },
      expectedResult: [],
    },
  ];
  nodeCopiesCases.forEach((testData) => {
    it('getDefaultNodeCopies should return the default nodes copies from state', () => {
      const result = wbsQuery.getDefaultNodeCopies(testData.store);
      expect(result).toEqual(testData.expectedResult);
    });
  });

  describe('getFilteredActiveNodes', () => {
    it('should return the active tags sorted by node name alphabetically and logically', () => {
      const wbsNodes = [
        { id: '1', nodeName: 'test' },
        { id: '2', nodeName: 'Test' },
        { id: '3', nodeName: 'test 12' },
        { id: '4', nodeName: 'a     b    c    f' },
        { id: '5', nodeName: 'test 14' },
        { id: '6', nodeName: 'test 1' },
        { id: '7', nodeName: 'a  b    c    d  e' },
      ] as WbsNode[];

      const storeState = {
        workBreakdownStructures: {
          defaultNodeCopies: [{ id: '8', nodeName: 'defaultTestNodeCopy', deleted: true }],
          activeNodes: [...wbsNodes, { id: '8', nodeName: 'defaultTestNodeCopy' }],
        },
      };

      const expectedWbsNodes = [
        { id: '7', nodeName: 'a  b    c    d  e' },
        { id: '4', nodeName: 'a     b    c    f' },
        { id: '1', nodeName: 'test' },
        { id: '2', nodeName: 'Test' },
        { id: '6', nodeName: 'test 1' },
        { id: '3', nodeName: 'test 12' },
        { id: '5', nodeName: 'test 14' },
      ] as WbsNode[];

      SortingService.sortDataByProperty = jest.fn().mockReturnValue(expectedWbsNodes);

      const result = wbsQuery.getFilteredActiveNodes(storeState);

      expect(result).toEqual(expectedWbsNodes);
      expect(SortingService.sortDataByProperty).toHaveBeenCalledWith(wbsNodes, 'nodeName');
    });
  });

  it('getSelectedCategory should return the selectedCategory from state', () => {
    const expectedSelectedCategory = {
      id: '1',
      name: 'Area',
      treeName: 'wbs3',
      forestId: 'forestId',
      industry: DiscriminatorIndustry.Electrical,
    };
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
      region: region,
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

  describe('getAllWbsNodes', () => {
    it('should return the combined list of active and deleted nodes sorted by node name alphabetically and logically', () => {
      const activeNodes = [
        { id: '1', nodeName: 'test' },
        { id: '3', nodeName: 'test 12' },
        { id: '4', nodeName: 'a     b    c    f' },
        { id: '5', nodeName: 'test 14' },
      ] as WbsNode[];

      const deletedNodes = [
        { id: '7', nodeName: 'a  b    c    d  e' },
        { id: '2', nodeName: 'Test' },
        { id: '6', nodeName: 'test 1' },
      ] as WbsNode[];

      const storeState = {
        workBreakdownStructures: {
          defaultNodeCopies: [],
          activeNodes: activeNodes,
          deletedNodes: deletedNodes,
        },
      }

      const expectedWbsNodes = [
        { id: '7', nodeName: 'a  b    c    d  e' },
        { id: '4', nodeName: 'a     b    c    f' },
        { id: '1', nodeName: 'test' },
        { id: '2', nodeName: 'Test' },
        { id: '6', nodeName: 'test 1' },
        { id: '3', nodeName: 'test 12' },
        { id: '5', nodeName: 'test 14' },
      ];

      SortingService.sortDataByProperty = jest.fn().mockReturnValue(expectedWbsNodes);

      const result = wbsQuery.getAllWbsNodes(storeState);

      expect(result).toEqual(expectedWbsNodes);
      expect(SortingService.sortDataByProperty).toHaveBeenCalledWith(activeNodes.concat(deletedNodes), 'nodeName');
    });
  });
});
