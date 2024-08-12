import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Tier, WbsNode, WbsTreeFilter } from '@hcworkspace/hcui/wbs/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as WbsActions from './wbs.actions';
import { WbsFacade } from './wbs.facade';
import { WbsRegion } from '../models/wbsRegion';
import { WbsPartialState, WbsState } from './wbs.reducer';
import { wbsQuery } from './wbs.selectors';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';

import cloneDeep from 'lodash/cloneDeep';

// jest.mock('lodash/cloneDeep', () => {
//   return {
//     __esModule: true,
//     default: (options) => {
//       return options;
//     },
//   };
// });


// jest.mock('lodash/cloneDeep', () => {
//   return {
//     __esModule: true,
//     default: jest.fn(() => {}),
//     cloneDeep: jest.fn((options) => options),
//   };
// });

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

  it('getWbsReferenceData should return WbsReferenceData by region, industry, tier and treeName', () => {
    const subject = TestBed.inject(WbsFacade);
    const treeName = 'Wbs test tree';
    const region = 'UK';
    const industry = DiscriminatorIndustry.Electrical;
    const tier = Tier.Base;

    jest.spyOn(store, 'select').mockImplementation((selector) => {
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

    jest.spyOn(store, 'select').mockImplementation((selector) => {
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
    storeMock.dispatch = jest.fn(() => 'dispatch');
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
      <any>{ treeId: 'treeId', treeName: 'treeName', region: 'UK', industry: DiscriminatorIndustry.Mechanical },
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
    storeMock.dispatch = jest.fn(() => 'dispatch');
    const subject = TestBed.inject(WbsFacade);

    const wbsNode = <any>{ nodeName: 'testNode' };
    subject.createNode(wbsNode);

    expect(storeMock.dispatch).toHaveBeenCalledWith(WbsActions.createNode({ node: wbsNode }));
  });

  it('should return the update status of the manage wbs slider', () => {
    const expected = true;
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === wbsQuery.getIsWbsUpdateInProgress) {
        return of(expected);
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
    storeMock.dispatch = jest.fn(() => 'dispatch');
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

  it('setSelectedNodesExtended() should dispatch an setSelectedNodesExtended() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn(() => 'dispatch');
    const subject = TestBed.inject(WbsFacade);

    subject.setSelectedNodesExtended([]);

    expect(storeMock.dispatch).toHaveBeenCalledWith(WbsActions.setSelectedNodesExtended({ wbsNodesExtended: [] }));
  });

  it('setSelectedCategory() should dispatch the categorySelected() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn(() => 'dispatch');
    const subject = TestBed.inject(WbsFacade);

    const expectedSelectedCategory = {
      id: '1',
      name: 'Area',
      treeName: 'wbs3',
      forestId: 'forest1',
      industry: DiscriminatorIndustry.Electrical,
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
        nodes: [node]
      }),
    });

    expect(subject.tagCreatedFailure$).toBeObservable(
      hot('a', {
        a: node,
      })
    );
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
        nodes: [node]
      }),
    });

    expect(subject.tagDeletedFailure$).toBeObservable(
      hot('a', {
        a: node,
      })
    );
  });

  describe('getCompanyCategoriesWithoutTier', () => {
    // it('should return the categories for a company with the industry and region info based on the companyIndustries', () => {
    //   const wbs1Id = '1';
    //   const wbs2Id = '2';
    //   const wbs1Name = 'wbs1';
    //   const wbs2Name = 'wbs2';
    //   const expectedRegion = 'UK';
    //   const expectedWbsReferenceTrees: WbsReferenceData[] = [
    //     <any>{
    //       treeId: wbs1Id,
    //       treeName: wbs1Name,
    //       region: expectedRegion,
    //       industry: DiscriminatorIndustry.Mechanical,
    //       tier: Tier.Pro,
    //     },
    //     <any>{
    //       treeId: wbs2Id,
    //       treeName: wbs2Name,
    //       region: expectedRegion,
    //       industry: DiscriminatorIndustry.Electrical,
    //       tier: Tier.Base,
    //     },
    //     <any>{
    //       treeId: '3',
    //       treeName: 'wbs1',
    //       region: 'US',
    //       industry: DiscriminatorIndustry.Mechanical,
    //       tier: Tier.Pro,
    //     },
    //     <any>{
    //       treeId: '4',
    //       treeName: 'wbs1',
    //       region: 'CA',
    //       industry: DiscriminatorIndustry.Mechanical,
    //       tier: Tier.Base,
    //     },
    //   ];

    //   const expectedCustomerTrees: WbsTreeResponse[] = [
    //     <any>{ id: wbs1Id, name: wbs1Name },
    //     <any>{ id: wbs2Id, name: wbs2Name },
    //     <any>{ id: '112', name: 'n12' },
    //   ];

    //   jest.spyOn(store, 'select').mockImplementation((selector) => {
    //     if (selector === wbsQuery.getAllWbsReferenceData) {
    //       return of(expectedWbsReferenceTrees);
    //     }
    //     if (selector === wbsQuery.getCustomerTrees) {
    //       return of(expectedCustomerTrees);
    //     }
    //     return EMPTY;
    //   });

    //   const expectedCompanyCategories: WbsTreeResponse[] = [
    //     <any>{
    //       id: wbs1Id,
    //       name: wbs1Name,
    //       region: expectedRegion,
    //       industry: DiscriminatorIndustry.Mechanical,
    //     },
    //     <any>{
    //       id: wbs2Id,
    //       name: wbs2Name,
    //       region: expectedRegion,
    //       industry: DiscriminatorIndustry.Electrical,
    //     },
    //   ];
    //   const subject = TestBed.inject(WbsFacade);
    //   let emits = [];

    //   subject.getCompanyCategoriesWithoutTier(expectedRegion, [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical]).subscribe((data) => emits.push(data));

    //   expect(emits[0]).toEqual(expectedCompanyCategories);
    // });

    it('getCompanyCategoriesWithoutTier should return the company categories without tier', () => {
      const subject = TestBed.inject(WbsFacade);
      const region: WbsRegion = 'UK';
      const companyIndustries: DiscriminatorIndustry[] = [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical];

      const wbsReferenceData: WbsReferenceData[] = [
        {
          treeId: 'tree1',
          region: 'UK',
          industry: DiscriminatorIndustry.Electrical,
          id: '',
          color: '',
          forestId: '',
          tier: Tier.Base,
          treeName: '',
        },
        {
          treeId: 'tree2',
          region: 'UK',
          industry: DiscriminatorIndustry.Mechanical,
          id: '',
          color: '',
          forestId: '',
          tier: Tier.Base,
          treeName: '',
        },
        {
          treeId: 'tree3',
          region: 'US',
          industry: DiscriminatorIndustry.Electrical,
          id: '',
          color: '',
          forestId: '',
          tier: Tier.Base,
          treeName: '',
        },
      ];

      const customerTrees: WbsTreeResponse[] = [
        {
          id: 'tree1', industry: DiscriminatorIndustry.Electrical, region: 'UK',
          createdAt: '',
          createdBy: '',
          modifiedAt: '',
          modifiedBy: '',
          v: 0,
          name: '',
          type: ''
        },
        {
          id: 'tree2', industry: DiscriminatorIndustry.Mechanical, region: 'UK',
          createdAt: '',
          createdBy: '',
          modifiedAt: '',
          modifiedBy: '',
          v: 0,
          name: '',
          type: ''
        },
        {
          id: 'tree3', industry: DiscriminatorIndustry.Electrical, region: 'US',
          createdAt: '',
          createdBy: '',
          modifiedAt: '',
          modifiedBy: '',
          v: 0,
          name: '',
          type: ''
        },
      ];

      (cloneDeep as any).mockImplementationOnce((data) => {
        return jest.requireActual('lodash/cloneDeep')(data);
      });

      // jest.mock('cloneDeep', () => {
      //   return {
      //     __esModule: true,
      //     ...jest.requireActual('cloneDeep'),
      //   };
      // });

      jest.spyOn(store, 'select').mockReturnValueOnce(of(wbsReferenceData)).mockReturnValueOnce(of(customerTrees));

      subject.getCompanyCategoriesWithoutTier(region, companyIndustries).subscribe((result) => {
        expect(result).toEqual([
          {
            id: 'tree1',
            industry: DiscriminatorIndustry.Electrical,
            region: 'UK',
            createdAt: '',
            createdBy: '',
            modifiedAt: '',
            modifiedBy: '',
            v: 0,
            name: '',
            type: ''
          },
          {
            id: 'tree2',
            industry: DiscriminatorIndustry.Mechanical,
            region: 'UK',
            createdAt: '',
            createdBy: '',
            modifiedAt: '',
            modifiedBy: '',
            v: 0,
            name: '',
            type: ''
          },
        ]);
        //done();
      });
    });

    // it('should return an empty array if no reference categories and customer trees are available', () => {
    //   const region: WbsRegion = 'UK';
    //   const companyIndustries: DiscriminatorIndustry[] = [];

    //   store.select.and.returnValues(of([]), of([]));

    //   let result: WbsTreeResponse[];
    //   facade.getCompanyCategoriesWithoutTier(region, companyIndustries).subscribe((categories) => {
    //     result = categories;
    //   });

    //   expect(result).toEqual([]);
    // });

    // it('should return an empty array if no matching reference categories and customer trees are available', () => {
    //   const region: WbsRegion = 'UK';
    //   const companyIndustries: DiscriminatorIndustry[] = [DiscriminatorIndustry.Electrical];

    //   const referenceCategories: WbsReferenceData[] = [
    //     {
    //       id: '',
    //       color: '',
    //       forestId: '',
    //       tier: Tier.Base,
    //       treeName: '',
    //       treeId: 'tree1',
    //       region: 'US',
    //       industry: DiscriminatorIndustry.Mechanical
    //     },
    //     {
    //       id: '',
    //       color: '',
    //       forestId: '',
    //       tier: Tier.Base,
    //       treeName: '',
    //       treeId: 'tree2',
    //       region: 'US',
    //       industry: DiscriminatorIndustry.Electrical
    //     },
    //   ];

    //   const customerTrees: WbsTreeResponse[] = [
    //     {
    //       id: 'tree3',
    //       region: 'US',
    //       industry: DiscriminatorIndustry.Electrical,
    //       createdAt: '',
    //       createdBy: '',
    //       modifiedAt: '',
    //       modifiedBy: '',
    //       v: 0,
    //       name: '',
    //       type: ''
    //     },
    //     {
    //       id: 'tree4',
    //       region: 'US',
    //       industry: DiscriminatorIndustry.Mechanical,
    //       createdAt: '',
    //       createdBy: '',
    //       modifiedAt: '',
    //       modifiedBy: '',
    //       v: 0,
    //       name: '',
    //       type: ''
    //     },
    //   ];

    //   store.select.and.returnValues(of(referenceCategories), of(customerTrees));

    //   let result: WbsTreeResponse[];
    //   facade.getCompanyCategoriesWithoutTier(region, companyIndustries).subscribe((categories) => {
    //     result = categories;
    //   });

    //   expect(result).toEqual([]);
    // });

    // it('should return the matching company categories with mapped region and industry', () => {
    //   const region: WbsRegion = 'UK';
    //   const companyIndustries: DiscriminatorIndustry[] = [
    //     DiscriminatorIndustry.Electrical,
    //     DiscriminatorIndustry.Mechanical,
    //   ];

    //   const referenceCategories: WbsReferenceData[] = [
    //     {
    //       id: '',
    //       color: '',
    //       forestId: '',
    //       tier: Tier.Base,
    //       treeName: '',
    //       treeId: 'tree1',
    //       region: 'UK',
    //       industry: DiscriminatorIndustry.Electrical,
    //     },
    //     {
    //       id: '',
    //       color: '',
    //       forestId: '',
    //       tier: Tier.Base,
    //       treeName: '',
    //       treeId: 'tree2',
    //       region: 'UK',
    //       industry: DiscriminatorIndustry.Mechanical
    //     },
    //     {
    //       id: '',
    //       color: '',
    //       forestId: '',
    //       tier: Tier.Base,
    //       treeName: '',
    //       treeId: 'tree3',
    //       region: 'US',
    //       industry: DiscriminatorIndustry.Mechanical
    //     },
    //   ];

    //   const customerTrees: WbsTreeResponse[] = [
    //     {
    //       id: 'tree1', region: 'UK', industry: DiscriminatorIndustry.Electrical,
    //       createdAt: '',
    //       createdBy: '',
    //       modifiedAt: '',
    //       modifiedBy: '',
    //       v: 0,
    //       name: '',
    //       type: ''
    //     },
    //     {
    //       id: 'tree2', region: 'UK', industry: DiscriminatorIndustry.Mechanical,
    //       createdAt: '',
    //       createdBy: '',
    //       modifiedAt: '',
    //       modifiedBy: '',
    //       v: 0,
    //       name: '',
    //       type: ''
    //     },
    //     {
    //       id: 'tree3', region: 'US', industry: DiscriminatorIndustry.Electrical,
    //       createdAt: '',
    //       createdBy: '',
    //       modifiedAt: '',
    //       modifiedBy: '',
    //       v: 0,
    //       name: '',
    //       type: ''
    //     },
    //     {
    //       id: 'tree4', region: 'US', industry: DiscriminatorIndustry.Mechanical,
    //       createdAt: '',
    //       createdBy: '',
    //       modifiedAt: '',
    //       modifiedBy: '',
    //       v: 0,
    //       name: '',
    //       type: ''
    //     },
    //   ];

    //   store.select.and.returnValues(of(referenceCategories), of(customerTrees));

    //   let result: WbsTreeResponse[];
    //   facade.getCompanyCategoriesWithoutTier(region, companyIndustries).subscribe((categories) => {
    //     result = categories;
    //   });

    //   expect(result).toEqual([
    //     {
    //       id: 'tree1',
    //       region: 'UK',
    //       industry: DiscriminatorIndustry.Electrical,
    //       createdAt: '',
    //       createdBy: '',
    //       modifiedAt: '',
    //       modifiedBy: '',
    //       v: 0,
    //       name: '',
    //       type: ''
    //     },
    //     {
    //       id: 'tree2',
    //       region: 'UK',
    //       industry: DiscriminatorIndustry.Mechanical,
    //       createdAt: '',
    //       createdBy: '',
    //       modifiedAt: '',
    //       modifiedBy: '',
    //       v: 0,
    //       name: '',
    //       type: ''
    //     },
    //   ]);
    // });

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
          industry: DiscriminatorIndustry.Mechanical,
          tier: Tier.Base,
        },
        <any>{
          treeId: wbs2Id,
          treeName: wbs2Name,
          region: expectedRegion,
          industry: DiscriminatorIndustry.Electrical,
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
});
