import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { EditComponentAdapter } from './edit-component.adapter';
import { EditComponentService } from '../services/edit-component.service';
import { EditComponent, ProductClassificationEnum } from '@hcworkspace/construction-content-portal/content-tools/model';
import { SearchResponse } from '@hcworkspace/shared/content/provider/model';
import {
  PagedSearchResults,
  ResultFilterCategory,
  SearchFilterCategory,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { Guid } from 'guid-typescript';

describe('EditComponentAdapter', () => {
  const filterMockData = [
    {
      filterKey: 'manufacturerName',
      filterTitle: 'Manufacturer',
      filterItems: ['List Value', 'American Pipe', 'Custom Pipe', 'Test Value', 'Test Value1'],
    },
    {
      filterKey: 'productClass',
      filterTitle: 'Item Type',
      filterItems: ['item-type-1', 'item-type-2', 'item-type-3', 'item-type-4'],
    },
    {
      filterKey: 'componentName',
      filterTitle: 'Size',
      filterItems: ['size-1', 'size-2', 'size-3', 'size-4'],
    },
  ] as ResultFilterCategory[];
  beforeEach(() => {
    const mockData: SearchFilterCategory[] = [
      {
        filterKey: ProductClassificationEnum.componentGroup,
        filterHeading: 'Component Group',
        filterValue: undefined,
        id: Guid.create().toString(),
        hasChildren: true,
        children: [
          {
            id: Guid.create().toString(),
            filterHeading: 'Grounding & Bonding',
            filterKey: 'componentGroup',
            filterValue: ['Grounding & Bonding'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Tray Systems',
                filterKey: 'componentGroup',
                filterValue: ['Tray Systems'],
                hasChildren: false,
              },
            ],
          },
        ],
      },
      {
        filterKey: ProductClassificationEnum.manufacturerName,
        filterHeading: 'Manufacturer',
        filterValue: undefined,
        id: Guid.create().toString(),
        hasChildren: true,
        children: [
          {
            id: Guid.create().toString(),
            filterHeading: 'Boxes & Cabinets',
            filterKey: 'componentGroup',
            filterValue: ['Boxes & Cabinets'],
            hasChildren: false,
          },
        ],
      },
    ];

    const searchMockData = {
      itemCount: 972,
      pageNumber: 1,
      pageSize: 49,
      items: [
        {
          id: 180,
          productName: 'product-1-1',
          class: 'class-1-1',
          type: 'type-1-1',
          manufactureName: 'manufacture-1-1',
          description: 'description-1-1',
          componentGroup: 'componentGroup-1-1',
          continentCode: 'continentCode-1-1',
          countryCode: 'countryCode-1-1',
          tradeDiscipline: 'tradeDiscipline-1-1',
        },
        {
          id: 156,
          productName: 'product-2-2',
          class: 'class-2-2',
          type: 'type-2-2',
          manufactureName: 'manufacture-2-2',
          description: 'description-2-2',
          componentGroup: 'componentGroup-2-2',
          continentCode: 'continentCode-2-2',
          countryCode: 'countryCode-2-2',
          tradeDiscipline: 'tradeDiscipline-2-2',
        },
      ],
      totalItems: 972,
      totalPages: 20,
    };

    const editComponentServiceStub = MockService(EditComponentService, {
      search(pageNumber: number, pageSize: number): Observable<SearchResponse<EditComponent>> {
        return of(searchMockData);
      },
      mockEditComponentsData(pageSize: number, pageNumber: number) {
        return [];
      },
      getRandomInt(min: number, max: number) {
        return 2;
      },
      getDrillDownFilterData() {
        return of(mockData);
      },
      getResultFilterData() {
        return of(filterMockData);
      },
    });

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        {
          provide: EditComponentAdapter,
          useFactory: () => new EditComponentAdapter(editComponentServiceStub),
        },
        { provide: EditComponentService, useFactory: () => editComponentServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(EditComponentAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured to support category search', () => {
    const subject = TestBed.inject(EditComponentAdapter);
    expect(subject.filterCategoriesSupported).toBeTrue();
  });

  it('should be configured to return perform server side paging', () => {
    const subject = TestBed.inject(EditComponentAdapter) as EditComponentAdapter;
    expect(subject.paginationMode).toEqual('server');
  });

  describe('Keyword Search', () => {
    it('should be configured to support keyword search', () => {
      const subject = TestBed.inject(EditComponentAdapter);
      expect(subject.keywordSearchSupported).toEqual(true);
    });
  });

  describe('Results Filtering', () => {
    it('should be configured to support results filtering', () => {
      const subject = TestBed.inject(EditComponentAdapter);
      expect(subject.resultsFilteringSupported).toEqual(true);
    });
  });

  describe('Category (Drilldown) Search', () => {
    it('should be configured to support category search', () => {
      const subject = TestBed.inject(EditComponentAdapter);
      expect(subject.filterCategoriesSupported).toBeTruthy();
    });

    describe('loadFilterCategories', () => {
      [
        { key: ProductClassificationEnum.manufacturerName, heading: 'Manufacturer' },
        { key: ProductClassificationEnum.componentGroup, heading: 'Component Group' },
      ].forEach((testCase) => {
        it(`should provide the top level category: ${testCase.key}`, () => {
          const subject = TestBed.inject(EditComponentAdapter);

          // Act
          let result: SearchFilterCategory[];
          subject.loadFilterCategories().subscribe((categories) => (result = categories));

          // Assert
          const category = result.find((category) => category.filterKey === testCase.key);
          expect(category.id).toEqual(jasmine.any(String));
          expect(category.filterKey).toEqual(testCase.key);
          expect(category.filterValue).toBeUndefined();
          expect(category.filterHeading).toEqual(testCase.heading);
          expect(category.hasChildren).toBeTruthy();
          expect(category.expanded).toBeFalsy();
        });
      });
    });
  });

  describe('Search Query ', () => {
    it('runPagedSearchQuery', () => {
      const param = {
        searchTerm: 'test',
        pageNumber: 1,
        pageSize: 49,
        filters: [],
        resultFilters: [],
      };
      let altItemsResults: PagedSearchResults;
      const subject = TestBed.inject(EditComponentAdapter);
      const runPagedSearchQuerySpy = spyOn(subject, 'runPagedSearchQuery').and.callThrough();
      subject.runPagedSearchQuery(param).subscribe((response) => (altItemsResults = response));
      expect(altItemsResults.totalCount).toEqual(972);
      expect(runPagedSearchQuerySpy).toHaveBeenCalled();
    });
  });

  describe('Results Filtering', () => {
    it('should be configured to support results filtering', () => {
      const subject = TestBed.inject(EditComponentAdapter);
      expect(subject.resultsFilteringSupported).toEqual(true);
    });

    describe('loadResultFilters', () => {
      it('should load result filters', () => {
        const subject = TestBed.inject(EditComponentAdapter);
        let filterResult: ResultFilterCategory[] = [];
        subject.loadResultFilters(null, null).subscribe((result) => (filterResult = result));

        expect(filterResult).toEqual(filterMockData);
      });
    });
  });
});
