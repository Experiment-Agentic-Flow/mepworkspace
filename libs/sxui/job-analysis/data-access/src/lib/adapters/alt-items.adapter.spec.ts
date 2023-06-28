import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { AltItemsAdapter } from './alt-items.adapter';
import { AltItemsService } from '../services/alt-items.service';
import { AltItem, ProductClassification } from '@hcworkspace/sxui/job-analysis/model';
import { SearchResponse } from '@hcworkspace/shared/content/provider/model';
import {
  PagedSearchResults,
  ResultFilterCategory,
  SearchFilterCategory,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { Guid } from 'guid-typescript';

describe('AltItemsAdapter', () => {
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

  const subCategoriesMockData = [
    {
      id: Guid.create().toString(),
      filterHeading: 'Boxes & Cabinets',
      filterKey: 'componentGroup',
      filterValue: ['Boxes & Cabinets'],
      hasChildren: false,
    },
  ];
  beforeEach(() => {
    const mockData: SearchFilterCategory[] = [
      {
        filterKey: ProductClassification.componentGroup,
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
        filterKey: ProductClassification.manufacturerName,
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
          resUpc: 121316,
          description: 'description-1-1',
          resManufacturer: 'manufacturer-1-1',
          resManufacturerCatalogCode: 'EMTELB1-1/2X30-1-1',
          size: '1',
          price: 166,
        },
        {
          id: 156,
          resUpc: 198055,
          description: 'description-1-2',
          resManufacturer: 'manufacturer-1-2',
          resManufacturerCatalogCode: 'EMTELB1-1/2X30-1-2',
          size: '2',
          price: 132,
        },
      ],
      totalItems: 972,
      totalPages: 20,
    };

    const altItemsServiceStub = MockService(AltItemsService, {
      search(pageNumber: number, pageSize: number): Observable<SearchResponse<AltItem>> {
        return of(searchMockData);
      },
      mockAltItemsData(pageSize: number, pageNumber: number) {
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
      getSubCategoriesFilterData() {
        return of(subCategoriesMockData);
      },
    });

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        {
          provide: AltItemsAdapter,
          useFactory: () => new AltItemsAdapter(altItemsServiceStub),
        },
        { provide: AltItemsService, useFactory: () => altItemsServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AltItemsAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured to support category search', () => {
    const subject = TestBed.inject(AltItemsAdapter);
    expect(subject.filterCategoriesSupported).toBeTrue();
  });

  it('should be configured to return perform server side paging', () => {
    const subject = TestBed.inject(AltItemsAdapter) as AltItemsAdapter;
    expect(subject.paginationMode).toEqual('server');
  });

  describe('Keyword Search', () => {
    it('should be configured to support keyword search', () => {
      const subject = TestBed.inject(AltItemsAdapter);
      expect(subject.keywordSearchSupported).toEqual(true);
    });
  });

  describe('Results Filtering', () => {
    it('should be configured to support results filtering', () => {
      const subject = TestBed.inject(AltItemsAdapter);
      expect(subject.resultsFilteringSupported).toEqual(true);
    });
  });

  describe('Category (Drilldown) Search', () => {
    it('should be configured to support category search', () => {
      const subject = TestBed.inject(AltItemsAdapter);
      expect(subject.filterCategoriesSupported).toBeTruthy();
    });

    describe('loadFilterCategories', () => {
      [
        { key: ProductClassification.manufacturerName, heading: 'Manufacturer' },
        { key: ProductClassification.componentGroup, heading: 'Component Group' },
      ].forEach((testCase) => {
        it(`should provide the top level category: ${testCase.key}`, () => {
          const subject = TestBed.inject(AltItemsAdapter);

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

    describe('loadFilterSubCategories', () => {
      [
        { key: ProductClassification.manufacturerName, heading: 'Manufacturer' },
        { key: ProductClassification.componentGroup, heading: 'Component Group' },
      ].forEach((testCase) => {
        it(`should provide the sub category: ${testCase.key}`, () => {
          const subject = TestBed.inject(AltItemsAdapter);

          // Act
          let result: SearchFilterCategory[];
          subject.loadFilterSubCategories(testCase.key, '', []).subscribe((categories) => (result = categories));

          // Assert
          expect(result).toEqual(subCategoriesMockData);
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
      const subject = TestBed.inject(AltItemsAdapter);
      const runPagedSearchQuerySpy = spyOn(subject, 'runPagedSearchQuery').and.callThrough();
      subject.runPagedSearchQuery(param).subscribe((response) => (altItemsResults = response));
      expect(altItemsResults.totalCount).toEqual(972);
      expect(runPagedSearchQuerySpy).toHaveBeenCalled();
    });
  });

  describe('Results Filtering', () => {
    it('should be configured to support results filtering', () => {
      const subject = TestBed.inject(AltItemsAdapter);
      expect(subject.resultsFilteringSupported).toEqual(true);
    });

    describe('loadResultFilters', () => {
      it('should load result filters', () => {
        const subject = TestBed.inject(AltItemsAdapter);
        let filterResult: ResultFilterCategory[] = [];
        subject.loadResultFilters(null, null).subscribe((result) => (filterResult = result));

        expect(filterResult).toEqual(filterMockData);
      });
    });
  });
});
