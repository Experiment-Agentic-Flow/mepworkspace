import { TestBed } from '@angular/core/testing';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Tier, WbsNode, WbsTreeFilter } from '@hcworkspace/hcui/wbs/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { EMPTY, of } from 'rxjs';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { WbsRegion } from '../models/wbsRegion';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import * as WbsActions from './wbs.actions';
import { WbsFacade } from './wbs.facade';
import { WbsPartialState, WbsState } from './wbs.reducer';
import { wbsQuery } from './wbs.selectors';

describe('WbsFacade', () => {
  const initialState: WbsState = {
    customerForest: 'forestId',
    customerTrees: [],
    wbsReferenceDataList: null,
    activeNodes: [<any>{ treeName: 'treeName' }],
    deletedNodes: [],
    lastCreatedNode: <any>{ treeName: 'treeName' },
    nodesLoaded: false,
    suggestedTags: [],
    selectedTags: [],
    additionalTreesToCreate: [],
    isWbsUpdateInProgress: false,
    defaultNodeCopies: [],
    selectedCategory: undefined,
  };

  let store: MockStore<WbsPartialState>;
  let actions$;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [WbsFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<WbsPartialState>;
  });

  it('should be created', () => {
    const subject = TestBed.inject(WbsFacade);
    expect(subject).toBeTruthy();
  });

  it('getRegionalWbsReferenceDataByTierAndIndustry should return WbsReferenceData list by region, industry and tier', () => {
    const subject = TestBed.inject(WbsFacade);
    const wbsTreeFilter = <WbsTreeFilter>{
      treeName: 'Wbs test tree',
      region: 'UK',
      industry: 'Mechanical',
      tier: Tier.Base,
    };

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === wbsQuery.getWbsByIndustryRegionTier) {
        return of([wbsTreeFilter]);
      }
      return EMPTY;
    });

    const emits = [];
    subject.getRegionalWbsReferenceDataByTierAndIndustry(wbsTreeFilter).subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual([
      <any>{
        treeName: wbsTreeFilter.treeName,
        region: wbsTreeFilter.region,
        tier: wbsTreeFilter.tier,
        industry: wbsTreeFilter.industry,
      },
    ]);
  });

  it('loadNodes() should dispatch an loadNodes() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(WbsFacade);

    const expectedPayload = [{ forestId: 'ForestTest', treeId: 'TreeTest', deletedNodes: true }];
    subject.loadNodes(expectedPayload);

    expect(storeMock.dispatch).toHaveBeenCalledWith(WbsActions.loadNodes({ treesInformation: expectedPayload }));
  });

  it('wbsNodes$ should return the nodes provided by selector from store', () => {
    const expectedNodes = [<any>{ treeName: 'treeName' }];

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === wbsQuery.getFilteredActiveNodes) {
        return of(expectedNodes);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(WbsFacade);
    const emits = [];
    subject.wbsNodes$.subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(expectedNodes);
  });

  it('lastCreatedNode$ should return the node provided by selector from store', () => {
    const expectedNode = <any>{ treeName: 'treeName' };

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === wbsQuery.getLastCreatedNode) {
        return of(expectedNode);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(WbsFacade);
    const emits = [];
    subject.lastCreatedNode$.subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(expectedNode);
  });

  it('customerForestId$ should return the forestId of the forest provided by selector from store', () => {
    const expectedForesId = 'forestId';

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === wbsQuery.getForestId) {
        return of(expectedForesId);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(WbsFacade);
    const emits = [];
    subject.customerForestId$.subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(expectedForesId);
  });

  it('nodesLoaded$ should return if the nodes are loaded based on selector from store', () => {
    const expected = true;

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === wbsQuery.getNodesLoaded) {
        return of(expected);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(WbsFacade);
    const emits = [];
    subject.nodesLoaded$.subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(expected);
  });

  it('additionalTreesToCreate$ should return the additional trees to create from state', () => {
    const expected = ['testTree1'];

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === wbsQuery.getAdditionalTreesToCreate) {
        return of(expected);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(WbsFacade);
    const emits = [];
    subject.additionalTreesToCreate$.subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(expected);
  });

  it('allWbsReferenceData$ should return the wbs reference data provided by selector from store', () => {
    const expectedWbsReferenceData = [
      <any>{ treeId: 'treeId', treeName: 'treeName', region: 'UK', industry: Industry.Mechanical },
    ];

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === wbsQuery.getAllWbsReferenceData) {
        return of(expectedWbsReferenceData);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(WbsFacade);
    const emits = [];
    subject.allWbsReferenceData$.subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(expectedWbsReferenceData);
  });

  it('createNode() should dispatch a createNode() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(WbsFacade);

    const wbsNode = <any>{ nodeName: 'testNode' };
    subject.createNode(wbsNode);

    expect(storeMock.dispatch).toHaveBeenCalledWith(WbsActions.createNode({ node: wbsNode }));
  });

  it('bulkUpdateNodes() should dispatch an bulkUpdateNodes() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(WbsFacade);

    const wbsNodes: WbsNode[] = [
      <any>{
        forestId: 'testForestId',
        treeId: 'testTreeId',
        nodeName: 'testNodeName',
      },
    ];
    const treeId = 'testTreeId';
    const forestId = 'testForestId';
    subject.bulkUpdateNodes(wbsNodes, forestId, treeId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      WbsActions.bulkUpdateNodes({ nodes: wbsNodes, forestId: forestId, treeId: treeId })
    );
  });

  it('bulkUpdateNodes() should include isReorder in the dispatched action when explicitly passed', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(WbsFacade);

    const wbsNodes: WbsNode[] = [<any>{ forestId: 'testForestId', treeId: 'testTreeId', nodeName: 'testNodeName' }];
    subject.bulkUpdateNodes(wbsNodes, 'testForestId', 'testTreeId', true);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      WbsActions.bulkUpdateNodes({
        nodes: wbsNodes,
        forestId: 'testForestId',
        treeId: 'testTreeId',
        isReorder: true,
      })
    );
  });

  it('reorderTag() should dispatch a reorderTag() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(WbsFacade);

    subject.reorderTag('a', 'b', null, 'testForestId', 'testTreeId');

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      WbsActions.reorderTag({
        itemToMoveId: 'a',
        lowerBoundKey: 'b',
        upperBoundKey: null,
        forestId: 'testForestId',
        treeId: 'testTreeId',
      })
    );
  });

  it('defaultNodeCopies$ should return the default nodes copies from state', () => {
    const expected: WbsNode[] = [
      <any>{
        id: '12',
        nodeName: 'test',
      },
    ];

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === wbsQuery.getDefaultNodeCopies) {
        return of(expected);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(WbsFacade);
    const emits = [];
    subject.defaultNodeCopies$.subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(expected);
  });

  it('setSuggestedTags() should dispatch an setSuggestedTags() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(WbsFacade);

    subject.setSuggestedTags([]);

    expect(storeMock.dispatch).toHaveBeenCalledWith(WbsActions.setSuggestedTags({ wbsNodesExtended: [] }));
  });

  it('setSelectedTags() should dispatch an setSelectedTags() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(WbsFacade);

    subject.setSelectedTags([]);

    expect(storeMock.dispatch).toHaveBeenCalledWith(WbsActions.setSelectedTags({ wbsNodesExtended: [] }));
  });

  it('setSelectedCategory() should dispatch the categorySelected() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(WbsFacade);

    const expectedSelectedCategory = {
      id: '1',
      name: 'Area',
      treeName: 'wbs3',
      forestId: 'forest1',
      industry: Industry.Electrical,
    };

    subject.setSelectedCategory(expectedSelectedCategory);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      WbsActions.categorySelected({ category: expectedSelectedCategory })
    );
  });

  it('tagCreatedSuccess$ should be triggered by bulkUpdateNodesSuccess and return the node being updated and not deleted', () => {
    const subject = TestBed.inject(WbsFacade);
    const node = <any>{ id: '112', nodeName: 'blabla', treeId: 'f1', deleted: false };
    actions$ = hot('a', {
      a: WbsActions.bulkUpdateNodesSuccess({
        nodes: [node],
        defaultDeletedNodes: [],
        forestId: '1',
        treeId: 'f1',
      }),
    });

    expect(subject.tagCreatedSuccess$).toBeObservable(
      hot('a', {
        a: node,
      })
    );
  });

  it('tagCreatedFailure$ should be triggered by bulkUpdateNodesFailure and return the node being updated and not deleted', () => {
    const subject = TestBed.inject(WbsFacade);
    const node = <any>{ id: '112', nodeName: 'blabla', treeId: 'f1', deleted: false };
    actions$ = hot('a', {
      a: WbsActions.bulkUpdateNodesFailure({
        nodes: [node],
      }),
    });

    expect(subject.tagCreatedFailure$).toBeObservable(
      hot('a', {
        a: node,
      })
    );
  });

  it('tagCreatedSuccess$ should not emit for a reorder-only bulk update', () => {
    const subject = TestBed.inject(WbsFacade);
    const node = <any>{ id: '112', nodeName: 'blabla', treeId: 'f1', deleted: false };
    actions$ = hot('a', {
      a: WbsActions.bulkUpdateNodesSuccess({
        nodes: [node],
        defaultDeletedNodes: [],
        forestId: '1',
        treeId: 'f1',
        isReorder: true,
      }),
    });

    expect(subject.tagCreatedSuccess$).toBeObservable(hot('-'));
  });

  it('tagCreatedFailure$ should not emit for a reorder-only bulk update', () => {
    const subject = TestBed.inject(WbsFacade);
    const node = <any>{ id: '112', nodeName: 'blabla', treeId: 'f1', deleted: false };
    actions$ = hot('a', {
      a: WbsActions.bulkUpdateNodesFailure({
        nodes: [node],
        isReorder: true,
      }),
    });

    expect(subject.tagCreatedFailure$).toBeObservable(hot('-'));
  });

  it('tagReorderedFailure$ should be triggered by a reorder-flagged bulkUpdateNodesFailure', () => {
    const subject = TestBed.inject(WbsFacade);
    const node = <any>{ id: '112', nodeName: 'blabla', treeId: 'f1', deleted: false };
    actions$ = hot('a', {
      a: WbsActions.bulkUpdateNodesFailure({
        nodes: [node],
        isReorder: true,
      }),
    });

    expect(subject.tagReorderedFailure$).toBeObservable(
      hot('a', {
        a: node,
      })
    );
  });

  it('tagReorderedFailure$ should not emit for a non-reorder bulkUpdateNodesFailure', () => {
    const subject = TestBed.inject(WbsFacade);
    const node = <any>{ id: '112', nodeName: 'blabla', treeId: 'f1', deleted: false };
    actions$ = hot('a', {
      a: WbsActions.bulkUpdateNodesFailure({
        nodes: [node],
      }),
    });

    expect(subject.tagReorderedFailure$).toBeObservable(hot('-'));
  });

  it('tagReorderedSuccess$ should be triggered by a reorder-flagged bulkUpdateNodesSuccess', () => {
    const subject = TestBed.inject(WbsFacade);
    const node = <any>{ id: '112', nodeName: 'blabla', treeId: 'f1', deleted: false };
    actions$ = hot('a', {
      a: WbsActions.bulkUpdateNodesSuccess({
        nodes: [node],
        defaultDeletedNodes: [],
        forestId: '1',
        treeId: 'f1',
        isReorder: true,
      }),
    });

    expect(subject.tagReorderedSuccess$).toBeObservable(
      hot('a', {
        a: node,
      })
    );
  });

  it('tagReorderedSuccess$ should not emit for a non-reorder bulkUpdateNodesSuccess', () => {
    const subject = TestBed.inject(WbsFacade);
    const node = <any>{ id: '112', nodeName: 'blabla', treeId: 'f1', deleted: false };
    actions$ = hot('a', {
      a: WbsActions.bulkUpdateNodesSuccess({
        nodes: [node],
        defaultDeletedNodes: [],
        forestId: '1',
        treeId: 'f1',
      }),
    });

    expect(subject.tagReorderedSuccess$).toBeObservable(hot('-'));
  });

  it('tagDeletedSuccess$ should be triggered by bulkUpdateNodesSuccess and return the node being deleted', () => {
    const subject = TestBed.inject(WbsFacade);
    const node = <any>{ id: '112', nodeName: 'node1', treeId: 'f1', deleted: true };
    actions$ = hot('a', {
      a: WbsActions.bulkUpdateNodesSuccess({
        nodes: [node],
        defaultDeletedNodes: [],
        forestId: '1',
        treeId: 'f1',
      }),
    });

    expect(subject.tagDeletedSuccess$).toBeObservable(
      hot('a', {
        a: node,
      })
    );
  });

  it('tagDeletedFailure$ should be triggered by bulkUpdateNodesFailure and return the node being deleted', () => {
    const subject = TestBed.inject(WbsFacade);
    const node = <any>{ id: '112', nodeName: 'node1', treeId: 'f1', deleted: true };
    actions$ = hot('a', {
      a: WbsActions.bulkUpdateNodesFailure({
        nodes: [node],
      }),
    });

    expect(subject.tagDeletedFailure$).toBeObservable(
      hot('a', {
        a: node,
      })
    );
  });

  describe('getCompanyCategoriesWithoutTier', () => {
    it('should return the company categories without tier', () => {
      const subject = TestBed.inject(WbsFacade);
      const region: WbsRegion = 'UK';
      const companyIndustries: Industry[] = [Industry.Electrical, Industry.Mechanical];

      const wbsReferenceData: WbsReferenceData[] = [
        {
          treeId: 'tree1',
          region: 'UK',
          industry: Industry.Electrical,
          id: '',
          color: '',
          forestId: '',
          tier: Tier.Base,
          treeName: '',
        },
        {
          treeId: 'tree2',
          region: 'UK',
          industry: Industry.Mechanical,
          id: '',
          color: '',
          forestId: '',
          tier: Tier.Base,
          treeName: '',
        },
        {
          treeId: 'tree3',
          region: 'US',
          industry: Industry.Electrical,
          id: '',
          color: '',
          forestId: '',
          tier: Tier.Base,
          treeName: '',
        },
      ];

      const customerTrees: WbsTreeResponse[] = [
        {
          id: 'tree1',
          industry: Industry.Electrical,
          region: 'UK',
          createdAt: '',
          createdBy: '',
          modifiedAt: '',
          modifiedBy: '',
          v: 0,
          name: '',
          type: '',
        },
        {
          id: 'tree2',
          industry: Industry.Mechanical,
          region: 'UK',
          createdAt: '',
          createdBy: '',
          modifiedAt: '',
          modifiedBy: '',
          v: 0,
          name: '',
          type: '',
        },
        {
          id: 'tree3',
          industry: Industry.Electrical,
          region: 'US',
          createdAt: '',
          createdBy: '',
          modifiedAt: '',
          modifiedBy: '',
          v: 0,
          name: '',
          type: '',
        },
      ];

      jest.spyOn(store, 'select').mockReturnValueOnce(of(wbsReferenceData)).mockReturnValueOnce(of(customerTrees));

      subject.getCompanyCategoriesWithoutTier(region, companyIndustries).subscribe((result) => {
        expect(result).toEqual([
          {
            id: 'tree1',
            industry: Industry.Electrical,
            region: 'UK',
            createdAt: '',
            createdBy: '',
            modifiedAt: '',
            modifiedBy: '',
            v: 0,
            name: '',
            type: '',
          },
          {
            id: 'tree2',
            industry: Industry.Mechanical,
            region: 'UK',
            createdAt: '',
            createdBy: '',
            modifiedAt: '',
            modifiedBy: '',
            v: 0,
            name: '',
            type: '',
          },
        ]);
      });
    });

    it('should return empty categories for a company with empty companyIndustries', () => {
      const wbs1Id = '1';
      const wbs2Id = '2';
      const wbs1Name = 'wbs1';
      const wbs2Name = 'wbs2';
      const expectedRegion = 'UK';
      const expectedWbsReferenceTrees: WbsReferenceData[] = [
        <any>{
          treeId: wbs1Id,
          treeName: wbs1Name,
          region: expectedRegion,
          industry: Industry.Mechanical,
          tier: Tier.Base,
        },
        <any>{
          treeId: wbs2Id,
          treeName: wbs2Name,
          region: expectedRegion,
          industry: Industry.Electrical,
          tier: Tier.Pro,
        },
      ];

      const expectedCustomerTrees: WbsTreeResponse[] = [
        <any>{ id: wbs1Id, name: wbs1Name },
        <any>{ id: wbs2Id, name: wbs2Name },
        <any>{ id: '112', name: 'n12' },
      ];

      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === wbsQuery.getAllWbsReferenceData) {
          return of(expectedWbsReferenceTrees);
        }
        if (selector === wbsQuery.getCustomerTrees) {
          return of(expectedCustomerTrees);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(WbsFacade);
      const emits = [];

      subject.getCompanyCategoriesWithoutTier(expectedRegion).subscribe((data) => emits.push(data));

      expect(emits[0]).toEqual([]);
    });
  });

  it('getRegionalWbsReferenceData should return WbsReferenceData list by region', () => {
    const subject = TestBed.inject(WbsFacade);
    const treeName = 'Wbs test tree';
    const region = 'UK';
    const expectedCustomerTrees: WbsTreeResponse[] = [<any>{ treeName: treeName, region: region }];

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === wbsQuery.getWbsByRegion) {
        return of(expectedCustomerTrees);
      }
      return EMPTY;
    });

    const emits = [];
    subject.getRegionalWbsReferenceData(region).subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(expectedCustomerTrees);
  });

  it('allWbsNodes$ should return both active and deleted nodes provided by selector from store', () => {
    const expectedNodes: WbsNode[] = [
      { forestId: 'forestId1', treeId: 'treeId1', nodeName: 'nodeName1' } as WbsNode,
      { forestId: 'forestId2', treeId: 'treeId2', nodeName: 'nodeName2' } as WbsNode,
      { forestId: 'forestId2', treeId: 'treeId2', nodeName: 'nodeName2', deleted: true } as WbsNode,
    ];

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === wbsQuery.getAllWbsNodes) {
        return of(expectedNodes);
      }
      return EMPTY;
    });

    const emits = [];
    const subject = TestBed.inject(WbsFacade);
    subject.allWbsNodes$.subscribe((data) => emits.push(data));

    expect(emits[0]).toEqual(expectedNodes);
  });

  describe('categoryWbsTagId', () => {
    it('should provide initial value for categoryWbsTagId', () => {
      const subject = TestBed.inject(WbsFacade);

      expect(subject.categoryWbsTagId()).toBe('');
    });
  });

  describe('createNodeSuccess$', () => {
    it('should emit the createNodeSuccess action on createNodeSuccess$', (done) => {
      const action = WbsActions.createNodeSuccess({
        node: {
          forestId: 'testForestId',
          treeId: 'testTreeId',
          nodeName: 'testNodeName',
          deleted: false,
          isDefaultNodeCopy: false,
        } as WbsNode,
      });

      actions$ = of(action);
      const facade = TestBed.inject(WbsFacade);

      facade.createNodeSuccess$.subscribe((result) => {
        expect(result).toEqual(action);
        done();
      });
    });
  });

  describe('isForestTreeDataLoaded', () => {
    [undefined, null, []].forEach((testValue) => {
      it(`should return false if the forest tree data is not ${testValue}`, () => {
        const subject = TestBed.inject(WbsFacade);
        jest.spyOn(subject, 'wbsNodes').mockReturnValue(testValue);
        const forestId = 'testForestId';
        const treeIds = ['testTreeId'];

        const result = subject.isForestTreeDataLoaded(forestId, treeIds);

        expect(result).toBe(false);
      });
    });

    it('should return false if the forest tree data is not loaded', () => {
      const subject = TestBed.inject(WbsFacade);
      jest
        .spyOn(subject, 'wbsNodes')
        .mockReturnValue([
          { forestId: 'testForestId', treeId: 'testTreeId0', nodeName: 'testNodeName' } as WbsNode,
          { forestId: 'testForestId', treeId: 'testTreeId1', nodeName: 'testNodeName' } as WbsNode,
          { forestId: 'testForestId', treeId: 'testTreeId2', nodeName: 'testNodeName2' } as WbsNode,
        ]);
      const forestId = 'testForestId';
      const treeIds = ['testTreeId0,testTreeId'];

      const result = subject.isForestTreeDataLoaded(forestId, treeIds);

      expect(result).toBe(false);
    });

    it('should return true if the forest tree data is loaded', () => {
      const subject = TestBed.inject(WbsFacade);
      jest
        .spyOn(subject, 'wbsNodes')
        .mockReturnValue([
          { forestId: 'testForestId', treeId: 'testTreeId', nodeName: 'testNodeName' } as WbsNode,
          { forestId: 'testForestId', treeId: 'testTreeId2', nodeName: 'testNodeName2' } as WbsNode,
        ]);
      const forestId = 'testForestId';
      const treeIds = ['testTreeId', 'testTreeId2'];

      const result = subject.isForestTreeDataLoaded(forestId, treeIds);

      expect(result).toBe(true);
    });
  });
});
