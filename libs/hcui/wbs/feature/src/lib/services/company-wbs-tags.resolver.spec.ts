import { TestBed } from '@angular/core/testing';
import { hot } from 'jasmine-marbles';
import { provideMockActions } from '@ngrx/effects/testing';
import { CompanyWbsTagsResolver } from './company-wbs-tags.resolver';
import { EMPTY, Observable, of } from 'rxjs';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { Tier } from '@hcworkspace/hcui/wbs/model';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

describe('CompanyWbsTagsResolver', () => {
  let actions$: Observable<any> = <any>{};
  beforeEach(() => {
    const wbsFacade: WbsFacade = <any>{
      selectedCategory$: EMPTY,
      loadNodes() {},
      allWbsReferenceData$: EMPTY,
    };

    const wbsStateService: WbsStateService = <any>{
      companySettings$: EMPTY,
      featureProFixedWBS$: EMPTY,
    };

    TestBed.configureTestingModule({
      providers: [
        CompanyWbsTagsResolver,
        { provide: WbsFacade, useFactory: () => wbsFacade },
        { provide: WbsStateService, useFactory: () => wbsStateService },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should load tags for the selectedCategory', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const selectedCategory = <any>{
      forestId: 'customerForest',
      id: 'treeId1',
      industry: DiscriminatorIndustry.Electrical,
    };
    wbsFacade.selectedCategory$ = of(selectedCategory);
    wbsFacade.allWbsReferenceData$ = of([<any>{}]);

    const stateService: WbsStateService = TestBed.inject(WbsStateService);
    stateService.companySettings$ = of(<any>{ region: 'UK' });
    stateService.featureProFixedWBS$ = of(false);

    const spyOnLoadTags = jest.spyOn(wbsFacade, 'loadNodes');

    const service = TestBed.inject(CompanyWbsTagsResolver);

    service.resolve(<any>{}, <any>{});

    const expectedCategoryInfo = [
      {
        treeId: selectedCategory.id,
        forestId: selectedCategory.forestId,
        deletedNodes: true,
      },
    ];
    expect(spyOnLoadTags).toHaveBeenCalledTimes(1);
    expect(spyOnLoadTags).toHaveBeenCalledWith(expectedCategoryInfo);
  });

  [
    {
      featureProFixedWBS: false,
      region: 'US',
      treeName: 'WorkBreakdown',
      expectedSystemCategory: {
        treeId: 'treeIdWorkBreakdown',
        forestId: 'ReferenceForestId',
        deletedNodes: false,
      },
    },
    {
      featureProFixedWBS: true,
      region: 'US',
      treeName: 'WorkBreakdown2',
      expectedSystemCategory: {
        treeId: 'treeIdWorkBreakdown2',
        forestId: 'ReferenceForestId',
        deletedNodes: false,
      },
    },
    {
      featureProFixedWBS: false,
      region: 'CA',
      treeName: 'WorkBreakdown',
      expectedSystemCategory: {
        treeId: 'treeIdWorkBreakdown',
        forestId: 'ReferenceForestId',
        deletedNodes: false,
      },
    },
    {
      featureProFixedWBS: true,
      region: 'CA',
      treeName: 'WorkBreakdown2',
      expectedSystemCategory: {
        treeId: 'treeIdWorkBreakdown2',
        forestId: 'ReferenceForestId',
        deletedNodes: false,
      },
    },
  ].forEach((testData) => {
    it(`should load tags for the selectedCategory including the system default tags for ${testData.region} region and Mechanical industry when featureProFixedWbs is ${testData.featureProFixedWBS}`, () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const selectedCategory = <any>{
        forestId: 'customerForest',
        id: 'treeId1',
        industry: DiscriminatorIndustry.Mechanical,
        treeName: testData.treeName,
      };
      wbsFacade.selectedCategory$ = of(selectedCategory);
      wbsFacade.allWbsReferenceData$ = of(<any>[
        {
          treeId: 'treeIdWorkBreakdown',
          forestId: 'ReferenceForestId',
          region: testData.region,
          industry: 'Mechanical',
          tier: Tier.Base,
          treeName: 'WorkBreakdown',
        },
        {
          treeId: 'treeIdWorkBreakdown2',
          forestId: 'ReferenceForestId',
          region: testData.region,
          industry: 'Mechanical',
          tier: Tier.Pro,
          treeName: 'WorkBreakdown2',
        },
      ]);

      const stateService: WbsStateService = TestBed.inject(WbsStateService);
      stateService.companySettings$ = of(<any>{ region: testData.region });
      stateService.featureProFixedWBS$ = of(testData.featureProFixedWBS);

      const spyOnLoadTags = jest.spyOn(wbsFacade, 'loadNodes');

      const service = TestBed.inject(CompanyWbsTagsResolver);

      service.resolve(<any>{}, <any>{});

      const expectedCategoryInfo = [
        {
          treeId: selectedCategory.id,
          forestId: selectedCategory.forestId,
          deletedNodes: true,
        },
        testData.expectedSystemCategory,
      ];
      expect(spyOnLoadTags).toHaveBeenCalledTimes(1);
      expect(spyOnLoadTags).toHaveBeenCalledWith(expectedCategoryInfo);
    });
  });

  it('should emit true when the tags are loaded successfuly', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const selectedCategory = <any>{ forestId: 'customerForest', id: 'treeId' };
    wbsFacade.selectedCategory$ = of(selectedCategory);
    wbsFacade.allWbsReferenceData$ = of([<any>{}]);
    const spyOnLoadTags = jest.spyOn(wbsFacade, 'loadNodes').mockImplementation(() => {});

    const stateService: WbsStateService = TestBed.inject(WbsStateService);
    stateService.companySettings$ = of(<any>{ region: 'UK' });
    stateService.featureProFixedWBS$ = of(false);

    actions$ = hot('-a', { a: WbsActions.loadNodesSuccess });

    const service = TestBed.inject(CompanyWbsTagsResolver);

    const expected$ = hot('-(b|)', { b: true });

    expect(service.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(spyOnLoadTags).toHaveBeenCalledTimes(1);
  });

  it('should emit an error if there is an error when loading the tags', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const selectedCategory = <any>{ forestId: 'customerForest', id: 'treeId' };
    wbsFacade.selectedCategory$ = of(selectedCategory);
    wbsFacade.allWbsReferenceData$ = of([<any>{}]);
    const spyOnLoadTags = jest.spyOn(wbsFacade, 'loadNodes').mockImplementation(() => {});

    const stateService: WbsStateService = TestBed.inject(WbsStateService);
    stateService.companySettings$ = of(<any>{ region: 'UK' });
    stateService.featureProFixedWBS$ = of(false);

    actions$ = hot('a', { a: WbsActions.loadNodesError });

    const service = TestBed.inject(CompanyWbsTagsResolver);

    const expected$ = hot('#', null, WbsActions.loadNodesError);

    expect(service.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(spyOnLoadTags).toHaveBeenCalledTimes(1);
  });

  [
    {
      region: 'US',
      treeName: 'WorkBreakdown',
      expectedSystemCategory: {
        treeId: 'treeIdWorkBreakdown',
        forestId: 'ReferenceForestId',
        deletedNodes: false,
      },
    },
    {
      region: 'US',
      treeName: 'WorkBreakdown2',
      expectedSystemCategory: {
        treeId: 'treeIdWorkBreakdown2',
        forestId: 'ReferenceForestId',
        deletedNodes: false,
      },
    },
    {
      region: 'CA',
      treeName: 'WorkBreakdown',
      expectedSystemCategory: {
        treeId: 'treeIdWorkBreakdown',
        forestId: 'ReferenceForestId',
        deletedNodes: false,
      },
    },
    {
      region: 'CA',
      treeName: 'WorkBreakdown2',
      expectedSystemCategory: {
        treeId: 'treeIdWorkBreakdown2',
        forestId: 'ReferenceForestId',
        deletedNodes: false,
      },
    },
  ].forEach((testData) => {
    it(`should load tags for the selectedCategory including the system default tags for ${testData.region} region and Mechanical industry`, () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const selectedCategory = <any>{
        forestId: 'customerForest',
        id: 'treeId1',
        industry: DiscriminatorIndustry.Mechanical,
        treeName: testData.treeName,
      };
      wbsFacade.selectedCategory$ = of(selectedCategory);
      wbsFacade.allWbsReferenceData$ = of(<any>[
        {
          treeId: 'treeIdWorkBreakdown',
          forestId: 'ReferenceForestId',
          region: testData.region,
          industry: 'Mechanical',
          tier: Tier.Base,
          treeName: 'WorkBreakdown',
        },
        {
          treeId: 'treeIdWorkBreakdown2',
          forestId: 'ReferenceForestId',
          region: testData.region,
          industry: 'Mechanical',
          tier: Tier.Pro,
          treeName: 'WorkBreakdown2',
        },
      ]);

      const stateService: WbsStateService = TestBed.inject(WbsStateService);
      stateService.companySettings$ = of(<any>{ region: testData.region });
      stateService.featureProFixedWBS$ = of(false);

      const spyOnLoadTags = jest.spyOn(wbsFacade, 'loadNodes');

      const service = TestBed.inject(CompanyWbsTagsResolver);

      service.resolve(<any>{}, <any>{});

      const expectedCategoryInfo = [
        {
          treeId: selectedCategory.id,
          forestId: selectedCategory.forestId,
          deletedNodes: true,
        },
        testData.expectedSystemCategory,
      ];
      expect(spyOnLoadTags).toHaveBeenCalledTimes(1);
      expect(spyOnLoadTags).toHaveBeenCalledWith(expectedCategoryInfo);
    });
  });
});
