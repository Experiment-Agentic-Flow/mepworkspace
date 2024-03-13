import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Tier, WbsNode, WbsTreeFilter } from '@hcworkspace/hcui/wbs/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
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
    selectedNodesExtended: [],
    additionalTreesToCreate: [],
    isWbsUpdateInProgress: false,
    defaultNodeCopies: [],
    selectedCategory: undefined,
    tagsForCategory: [],
  };

  let store: MockStore<WbsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [WbsFacade, provideMockStore({ initialState })],
    });

    store = TestBed.inject(Store) as MockStore<WbsPartialState>;
  });

  it('should be created', () => {
    const subject = TestBed.inject(WbsFacade);
    expect(subject).toBeTruthy();
  });

  it('getWbsReferenceData should return WbsReferenceData by region, industry, tier and treeName', () => {
    const subject = TestBed.inject(WbsFacade);
    const treeName = 'Wbs test tree';
    const region = 'UK';
    const industry = DiscriminatorIndustry.Electrical;
    const tier = Tier.Base;

    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === wbsQuery.getWbsReferenceDataTree) {
        return of(<any>{ treeName: treeName, region: region, industry: industry, tier: tier });
      }
      return EMPTY;
    });

    const wbsTreeFilter: WbsTreeFilter = {
      region: region,
      industry: industry,
      tier: tier,
      treeName: treeName,
    };
    const emits = [];

    subject.getWbsReferenceData(wbsTreeFilter).subscribe((data) => emits.push(data));

    expect(emits[0]).toEqual(<any>{ treeName: treeName, region: region, industry: industry, tier: tier });
  });

  it('getRegionalWbsReferenceDataByTier should return WbsReferenceData list by region and tier', () => {
    const subject = TestBed.inject(WbsFacade);
    const treeName = 'Wbs test tree';
    const region = 'UK';
    const tier = Tier.Base;

    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === wbsQuery.getWbsByRegionTier) {
        return of([<any>{ treeName: treeName, region: region, tier: tier }]);
      }
      return EMPTY;
    });

    const emits = [];
    subject.getRegionalWbsReferenceDataByTier(region, tier).subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual([<any>{ treeName: treeName, region: region, tier: tier }]);
  });

  it('getRegionalWbsReferenceDataByTierAndIndustry should return WbsReferenceData list by region, industry and tier', () => {
    const subject = TestBed.inject(WbsFacade);
    const wbsTreeFilter = <WbsTreeFilter>{
      treeName: 'Wbs test tree',
      region: 'UK',
      industry: 'Mechanical',
      tier: Tier.Base,
    };

    spyOn(store, 'select').and.callFake((selector) => {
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
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(WbsFacade);

    const expectedPayload = [{ forestId: 'ForestTest', treeId: 'TreeTest', deletedNodes: true }];
    subject.loadNodes(expectedPayload);

    expect(storeMock.dispatch).toHaveBeenCalledWith(WbsActions.loadNodes({ treesInformation: expectedPayload }));
  });

  it('loadTagsForCategory() should dispatch an loadTagsForCategory() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(WbsFacade);

    const expectedPayload = { forestId: 'ForestTest', treeId: 'TreeTest', deletedTags: false };
    subject.loadTagsForCategory(expectedPayload);

    expect(storeMock.dispatch).toHaveBeenCalledWith(WbsActions.loadTagsForCategory({ categoryInfo: expectedPayload }));
  });

  it('customerWbsNodes$ should return the nodes provided by selector from store', () => {
    const expectedNodes = [<any>{ treeName: 'treeName' }];

    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === wbsQuery.getFilteredActiveNodes) {
        return of(expectedNodes);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(WbsFacade);
    const emits = [];
    subject.customerWbsNodes$.subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(expectedNodes);
  });

  it('lastCreatedNode$ should return the node provided by selector from store', () => {
    const expectedNode = <any>{ treeName: 'treeName' };

    spyOn(store, 'select').and.callFake((selector) => {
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

    spyOn(store, 'select').and.callFake((selector) => {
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

    spyOn(store, 'select').and.callFake((selector) => {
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

    spyOn(store, 'select').and.callFake((selector) => {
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
      <any>{ treeId: 'treeId', treeName: 'treeName', region: 'UK', industry: DiscriminatorIndustry.Mechanical },
    ];

    spyOn(store, 'select').and.callFake((selector) => {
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
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(WbsFacade);

    const wbsNode = <any>{ nodeName: 'testNode' };
    subject.createNode(wbsNode);

    expect(storeMock.dispatch).toHaveBeenCalledWith(WbsActions.createNode({ node: wbsNode }));
  });

  it('should return the update status of the manage wbs slider', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === wbsQuery.getIsWbsUpdateInProgress) {
        return of(true);
      }

      return EMPTY;
    });

    const subject = TestBed.inject(WbsFacade);

    const emits = [];
    subject.isWbsUpdateInProgress$.subscribe((result) => emits.push(result));
    expect(emits[0]).toEqual(true);
  });

  it('bulkUpdateNodes() should dispatch an bulkUpdateNodes() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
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

  it('defaultNodeCopies$ should return the default nodes copies from state', () => {
    const expected: WbsNode[] = [
      <any>{
        id: '12',
        nodeName: 'test',
      },
    ];

    spyOn(store, 'select').and.callFake((selector) => {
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

  it('activeWbsNodes$ should return the active nodes from state', () => {
    const expected: WbsNode[] = [
      <any>{
        id: '12',
        nodeName: 'test',
      },
    ];

    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === wbsQuery.getActiveNodes) {
        return of(expected);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(WbsFacade);
    const emits = [];
    subject.activeWbsNodes$.subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(expected);
  });

  it('setSelectedNodesExtended() should dispatch an setSelectedNodesExtended() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(WbsFacade);

    subject.setSelectedNodesExtended([]);

    expect(storeMock.dispatch).toHaveBeenCalledWith(WbsActions.setSelectedNodesExtended( { wbsNodesExtended: [] } ));
  });

  it('getTreeIdColors should return a list with treeId and color by treeIds', () => {
    const subject = TestBed.inject(WbsFacade);
    const treeIds = ['1', '2'];
    const treeIdColorPairList = [
      {
        treeId: '1',
        color: 'red',
      },
      {
        treeId: '2',
        color: 'blue',
      },
    ];

    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === wbsQuery.getTreeIdColors) {
        return of(treeIdColorPairList);
      }
      return EMPTY;
    });

    const emits = [];
    subject.getTreeIdColors(treeIds).subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(treeIdColorPairList);
  });

  it('setSelectedCategory() should dispatch the categorySelected() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(WbsFacade);

    const expectedSelectedCategory = { id: '1', name: 'Area', treeName: 'wbs3', forestId: 'forest1'};

    subject.setSelectedCategory(expectedSelectedCategory);

    expect(storeMock.dispatch).toHaveBeenCalledWith(WbsActions.categorySelected( { category: expectedSelectedCategory } ));
  });
});
