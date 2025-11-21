import { TestBed } from '@angular/core/testing';
import { hot } from 'jasmine-marbles';
import { provideMockActions } from '@ngrx/effects/testing';
import { CompanyWbsTagsResolver } from './company-wbs-tags.resolver';
import { EMPTY, Observable, of } from 'rxjs';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { Tier } from '@hcworkspace/hcui/wbs/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { MockService } from 'ng-mocks';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';

describe('CompanyWbsTagsResolver', () => {
  let actions$: Observable<any> = <any>{};
  let applicationSettingsApi: ApplicationSettingsApi;

  beforeEach(() => {
    const wbsFacade: WbsFacade = <any>{
      selectedCategory$: EMPTY,
      loadNodes() {},
      allWbsReferenceData$: EMPTY,
    };

    const companySettings: CompanySettings = <any>{
      region: 'UK',
    };

    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      get applicationSettings$() {
        return of(companySettings);
      },
    });

    TestBed.configureTestingModule({
      providers: [
        CompanyWbsTagsResolver,
        { provide: WbsFacade, useFactory: () => wbsFacade },
        { provide: ApplicationSettingsApi, useValue: applicationSettingsApi },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should load tags for the selectedCategory', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const selectedCategory = <any>{
      forestId: 'customerForest',
      id: 'treeId1',
      industry: Industry.Electrical,
    };
    wbsFacade.selectedCategory$ = of(selectedCategory);
    wbsFacade.allWbsReferenceData$ = of([<any>{}]);

    const companySettings: CompanySettings = <any>{
      region: 'UK',
    };

    jest.spyOn(applicationSettingsApi, 'applicationSettings$', 'get').mockReturnValue(of(companySettings));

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

  it('should emit true when the tags are loaded successfuly', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const selectedCategory = <any>{ forestId: 'customerForest', id: 'treeId' };
    wbsFacade.selectedCategory$ = of(selectedCategory);
    wbsFacade.allWbsReferenceData$ = of([<any>{}]);
    const spyOnLoadTags = jest.spyOn(wbsFacade, 'loadNodes').mockImplementation(() => {});

    const companySettings: CompanySettings = <any>{
      region: 'UK',
    };

    jest.spyOn(applicationSettingsApi, 'applicationSettings$', 'get').mockReturnValue(of(companySettings));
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

    const companySettings: CompanySettings = <any>{
      region: 'UK',
    };

    jest.spyOn(applicationSettingsApi, 'applicationSettings$', 'get').mockReturnValue(of(companySettings));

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
        industry: Industry.Mechanical,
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

      const companySettings: CompanySettings = <any>{
        region: testData.region,
      };

      jest.spyOn(applicationSettingsApi, 'applicationSettings$', 'get').mockReturnValue(of(companySettings));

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
