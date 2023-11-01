import { TestBed } from '@angular/core/testing';
import { of, EMPTY } from 'rxjs';
import { LuckinsSearchAdapter } from './luckins-search.adapter';
import {
  LuckinsSearchService,
  LuckinsDataFilter,
  LuckinsIdentifierType,
  LuckinsSearchResultsViewModel,
  TSIUniqueIdentifierPair,
} from '@hcworkspace/hcui/content-provider/luckins/data-access';
import { CategoryFilterKeys } from '../models/category-filter-keys';
import { PagedSearchParams, SearchFilterCategory } from '@hcworkspace/shared/content/unified-search/data-access';

describe('LuckinsSearchAdapter', () => {
  const luckinsSearchServiceStub = <LuckinsSearchService>{
    search(searchTerm: LuckinsDataFilter) {},
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [LuckinsSearchAdapter, { provide: LuckinsSearchService, useFactory: () => luckinsSearchServiceStub }],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(LuckinsSearchAdapter);
    expect(subject).toBeDefined();
  });

  describe('Keyword Search', () => {
    it('should be configured to support keyword search', () => {
      const subject = TestBed.inject(LuckinsSearchAdapter);
      expect(subject.keywordSearchSupported).toEqual(true);
    });
  });

  describe('Paged Search', () => {
    describe('First Page search', () => {
      it('should perform a keyword search using the specified page size', () => {
        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;
        const mockLuckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        mockLuckinsSearchService.search = jasmine
          .createSpy('search')
          .withArgs({ searchWords: 'search-term', pageSize: 1, tsiUniqueIdentifierPairs: undefined })
          .and.returnValue(of([{ tsiItemCode: '1' }]));

        // Act
        const emits = [];
        subject
          .runPagedSearchQuery({ searchTerm: 'search-term', pageNumber: 1, pageSize: 1 })
          .subscribe((results) => emits.push(results));

        // Assert
        expect(emits[0]).toEqual({ data: [{ id: '1', tsiItemCode: '1' }], totalCount: 1 });
      });

      it('should perform a keyword search with filter using the specified page size', () => {
        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;
        const mockLuckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        mockLuckinsSearchService.search = jasmine
          .createSpy('search')
          .withArgs({
            searchWords: 'search-term',
            pageSize: 1,
            tsiUniqueIdentifierPairs: [{ tSIUniqueIdentifier: 'identifier', tSIUniqueIdentifierType: 1 }],
          })
          .and.returnValue(of([{ tsiItemCode: '1' }]));

        // Act
        const emits = [];
        subject
          .runPagedSearchQuery({
            searchTerm: 'search-term',
            pageNumber: 1,
            pageSize: 1,
            filters: [<any>{ filterValue: { tSIUniqueIdentifier: 'identifier', tSIUniqueIdentifierType: 1 } }],
          })
          .subscribe((results) => emits.push(results));

        // Assert
        expect(emits[0]).toEqual({ data: [{ id: '1', tsiItemCode: '1' }], totalCount: 1 });
      });

      it('should transform the keyword search results into the expected paged results format', () => {
        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;
        const mockLuckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        mockLuckinsSearchService.search = jasmine
          .createSpy('search')
          .withArgs({ searchWords: 'search-term', pageSize: 1, tsiUniqueIdentifierPairs: undefined })
          .and.returnValue(
            of([{ tsiItemCode: '1', catalogueNumber: 'cat-1' }, { tsiItemCode: '2' }, { tsiItemCode: '3' }])
          );

        // Act
        const emits = [];
        subject
          .runPagedSearchQuery({ searchTerm: 'search-term', pageNumber: 1, pageSize: 1 })
          .subscribe((results) => emits.push(results));

        // Assert
        expect(emits[0]).toEqual({
          data: [{ id: '1', tsiItemCode: '1', catalogueNumber: 'cat-1' }],
          totalCount: 3,
        });
      });
    });

    describe('Subsequent Pages Search', () => {
      it('should perform a lookup for the correct number of items based on the specified page size', () => {
        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;
        const mockLuckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        mockLuckinsSearchService.search = () =>
          of(<any>[{ tsiItemCode: '1', catalogueNumber: 'cat-1' }, { tsiItemCode: '2' }, { tsiItemCode: '3' }]);
        subject.runPagedSearchQuery({ searchTerm: 'first-page-search', pageNumber: 1, pageSize: 1 }).subscribe();
        mockLuckinsSearchService.lookupItems = jasmine.createSpy('lookupItems').and.returnValue(of());

        // Act
        subject.runPagedSearchQuery({ searchTerm: 'second-page-search', pageNumber: 2, pageSize: 1 }).subscribe();

        // Assert
        expect(mockLuckinsSearchService.lookupItems).toHaveBeenCalledWith([
          { tsiItemCode: '2' },
        ] as LuckinsSearchResultsViewModel[]);
      });

      it('should transform the lookup results into the expected paged results format', () => {
        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;
        const mockLuckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        mockLuckinsSearchService.search = () =>
          of([
            { tsiItemCode: '1', catalogueNumber: 'cat-1' },
            { tsiItemCode: '2' },
            { tsiItemCode: '3' },
          ] as LuckinsSearchResultsViewModel[]);
        subject.runPagedSearchQuery({ searchTerm: 'first-page-search', pageNumber: 1, pageSize: 1 }).subscribe();
        mockLuckinsSearchService.lookupItems = jasmine
          .createSpy('lookupItems')
          .and.returnValue(of([{ tsiItemCode: '2', catalogueNumber: 'cat-2' }]));

        // Act
        const emits = [];
        subject
          .runPagedSearchQuery({ searchTerm: 'second-page-search', pageNumber: 2, pageSize: 1 })
          .subscribe((results) => emits.push(results));

        // Assert
        expect(emits[0]).toEqual({ data: [{ id: '2', tsiItemCode: '2', catalogueNumber: 'cat-2' }], totalCount: 3 });
      });
    });

    describe('Search With Filters', () => {
      it('should ONLY perform a category filter search when the last selected filter was minor range', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.lookupItems = () => EMPTY;
        luckinsSearchService.searchByCategoryFilters = jasmine
          .createSpy('searchByCategoryFilters')
          .and.returnValue(of([]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;
        subject
          .runPagedSearchQuery({
            pageSize: 10,
            pageNumber: 1,
            filters: [
              { filterKey: 'filter-1', filterValue: { tSIUniqueIdentifier: '' } },
              { filterKey: 'filter-2', filterValue: { tSIUniqueIdentifier: 'filter-2-value' } },
            ] as any,
          } as PagedSearchParams)
          .subscribe(() => {});
        expect(luckinsSearchService.searchByCategoryFilters).not.toHaveBeenCalled();

        subject
          .runPagedSearchQuery({
            pageSize: 10,
            pageNumber: 1,
            searchTerm: '',
            filters: [
              { filterKey: 'filter-1', filterValue: { tSIUniqueIdentifier: 'filter-1-value' } },
              { filterKey: 'filter-2', filterValue: { tSIUniqueIdentifier: 'filter-2-value' } },
              { filterKey: CategoryFilterKeys.minorRange, filterValue: { tSIUniqueIdentifier: 'filter-3-value' } },
            ] as SearchFilterCategory[],
          } as PagedSearchParams)
          .subscribe(() => {});

        expect(luckinsSearchService.searchByCategoryFilters).toHaveBeenCalledWith(
          [
            { tSIUniqueIdentifier: 'filter-1-value' },
            { tSIUniqueIdentifier: 'filter-2-value' },
            { tSIUniqueIdentifier: 'filter-3-value' },
          ] as TSIUniqueIdentifierPair[],
          jasmine.any(Number)
        );
      });

      it('should perform a category filter search ignoring filters that have no value', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.searchByCategoryFilters = jasmine
          .createSpy('searchByCategoryFilters')
          .and.returnValue(of([]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;
        subject
          .runPagedSearchQuery((<any>{
            pageSize: 10,
            pageNumber: 1,
            filters: [
              { filterKey: 'filter-1', filterValue: { tSIUniqueIdentifier: '' } },
              { filterKey: 'filter-2', filterValue: { tSIUniqueIdentifier: 'filter-2-value' } },
              { filterKey: 'filter-3', filterValue: { tSIUniqueIdentifier: 'filter-3-value' } },
              { filterKey: CategoryFilterKeys.minorRange, filterValue: { tSIUniqueIdentifier: 'filter-4-value' } },
            ] as SearchFilterCategory[],
          }) as PagedSearchParams)
          .subscribe(() => {});

        expect(luckinsSearchService.searchByCategoryFilters).toHaveBeenCalledWith(
          [
            { tSIUniqueIdentifier: 'filter-2-value' },
            { tSIUniqueIdentifier: 'filter-3-value' },
            { tSIUniqueIdentifier: 'filter-4-value' },
          ] as TSIUniqueIdentifierPair[],
          jasmine.any(Number)
        );
      });

      it('should map filter category search results to paged result format', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.searchByCategoryFilters = jasmine.createSpy('searchByCategoryFilters').and.returnValue(
          of([
            { tsiItemCode: 'tsi-code-1', description: 'item-1' },
            { tsiItemCode: 'tsi-code-2', description: 'item-2' },
          ])
        );

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;
        let pagedresults;
        subject
          .runPagedSearchQuery({
            pageSize: 10,
            pageNumber: 1,
            filters: (<any>[
              { filterKey: 'filter-1', filterValue: { tSIUniqueIdentifier: '' } },
              { filterKey: CategoryFilterKeys.minorRange, filterValue: { tSIUniqueIdentifier: 'filter-2-value' } },
            ]) as SearchFilterCategory[],
          } as PagedSearchParams)
          .subscribe((results) => (pagedresults = results));

        expect(pagedresults).toEqual({
          data: [
            { id: 'tsi-code-1', tsiItemCode: 'tsi-code-1', description: 'item-1' },
            { id: 'tsi-code-2', tsiItemCode: 'tsi-code-2', description: 'item-2' },
          ],
          totalCount: 2,
        });
      });
    });
  });

  describe('loadFilterCategories', () => {
    it('should provide manufacturer filter categories', () => {
      const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

      // Act
      const emits = [];
      subject.loadFilterCategories().subscribe((fc) => emits.push(fc));

      // Assert
      const filterCats = emits[0];
      expect(filterCats[0].id).toEqual(jasmine.any(String));
      expect(filterCats[0].filterKey).toEqual('manufacturers');
      expect(filterCats[0].filterHeading).toEqual('Manufacturers');
      expect(filterCats[0].hasChildren).toBeTruthy();
      expect(filterCats[0].expanded).toBeUndefined();
    });

    it('should provide commodities filter categories', () => {
      const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

      // Act
      const emits = [];
      subject.loadFilterCategories().subscribe((fc) => emits.push(fc));

      // Assert
      const filterCats = emits[0];
      expect(filterCats[1].id).toEqual(jasmine.any(String));
      expect(filterCats[1].filterKey).toEqual('commodities');
      expect(filterCats[1].filterHeading).toEqual('Commodities');
      expect(filterCats[1].hasChildren).toBeTruthy();
      expect(filterCats[0].expanded).toBeUndefined();
    });
  });

  describe('loadFilterSubCategories', () => {
    describe('Commodities', () => {
      it('should retrieve a list of commodities', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine.createSpy('getProductCategories').and.returnValue(EMPTY);

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        subject
          .loadFilterSubCategories(CategoryFilterKeys.commodities, {
            tSIUniqueIdentifier: '',
            tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
          })
          .subscribe((filters) => {});

        expect(luckinsSearchService.getProductCategories).toHaveBeenCalledWith([
          { tSIUniqueIdentifier: '', tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL },
        ]);
      });

      it('should map the retrieved commodities to be a SearchFilterCategory with a key of "commodity"', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            { tSIUniqueIdentifier: '', tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL },
          ])
          .and.returnValue(of([[{ description: 'commodity-1' }, { description: 'commodity-2' }]]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(CategoryFilterKeys.commodities, {
            tSIUniqueIdentifier: '',
            tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
          })
          .subscribe((results) => (filters = results));

        expect(filters.every((x) => x.filterKey === CategoryFilterKeys.commodity)).toBeTruthy();
      });

      it('should map the retrieved commodities to be a SearchFilterCategory with a value made up of the commodity code and luckinsIdentifierType', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            { tSIUniqueIdentifier: '', tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL },
          ])
          .and.returnValue(of([{ code: 'commodity-code-1' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(CategoryFilterKeys.commodities, {
            tSIUniqueIdentifier: '',
            tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
          })
          .subscribe((results) => (filters = results));

        expect(filters[0].filterValue).toEqual({
          tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
          tSIUniqueIdentifier: 'commodity-code-1',
        });
      });

      it('should map the retrieved commodities to be a SearchFilterCategory with a heading', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            { tSIUniqueIdentifier: '', tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL },
          ])
          .and.returnValue(of([{ description: 'commodity-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(CategoryFilterKeys.commodities, {
            tSIUniqueIdentifier: '',
            tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
          })
          .subscribe((results) => (filters = results));

        expect(filters[0].filterHeading).toEqual('commodity-description');
      });

      it('should map the retrieved commodities to be a SearchFilterCategory with children', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            { tSIUniqueIdentifier: '', tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL },
          ])
          .and.returnValue(of([{ description: 'commodity-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(CategoryFilterKeys.commodities, {
            tSIUniqueIdentifier: '',
            tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
          })
          .subscribe((results) => (filters = results));

        expect(filters[0].hasChildren).toBeTruthy();
      });

      it('should map the retrieved commodities to be a SearchFilterCategory with id', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            { tSIUniqueIdentifier: '', tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL },
          ])
          .and.returnValue(of([{ description: 'commodity-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(CategoryFilterKeys.commodities, {
            tSIUniqueIdentifier: '',
            tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
          })
          .subscribe((results) => (filters = results));

        expect(filters[0].id).toEqual(jasmine.any(String));
      });
    });

    describe('Commondity', () => {
      it('should retrieve a list of commondity major ranges for the commodity identifier', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine.createSpy('getProductCategories').and.returnValue(EMPTY);

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.commodity,
            {
              tSIUniqueIdentifier: 'commodity-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: '',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
                },
              } as any,
            ]
          )
          .subscribe((filters) => {});

        expect(luckinsSearchService.getProductCategories).toHaveBeenCalledWith([
          {
            tSIUniqueIdentifier: 'commodity-identifier',
            tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
          },
        ]);
      });

      it('should map the retrieved commodity major ranges to be a SearchFilterCategory with a key of "commodity-major-range"', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'commodity-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
          ])
          .and.returnValue(
            of([[{ description: 'commodity-major-range-1' }, { description: 'commodity-major-range-2' }]])
          );

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.commodity,
            {
              tSIUniqueIdentifier: 'commodity-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: '',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
                },
              } as any,
            ]
          )
          .subscribe((results) => (filters = results));

        expect(filters.every((x) => x.filterKey === CategoryFilterKeys.commodityCodeMajor)).toBeTruthy();
      });

      it('should map the retrieved commodity major ranges to be a SearchFilterCategory with a value made up of the commodity code and luckinsIdentifierType', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'commodity-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
          ])
          .and.returnValue(of([{ code: 'commodity-major-range-code-1' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.commodity,
            {
              tSIUniqueIdentifier: 'commodity-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: '',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
                },
              } as any,
            ]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].filterValue).toEqual({
          tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
          tSIUniqueIdentifier: 'commodity-major-range-code-1',
        });
      });

      it('should map the retrieved commodity major ranges to be a SearchFilterCategory with a heading', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'commodity-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
          ])
          .and.returnValue(of([{ description: 'commodity-major-range-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.commodity,
            {
              tSIUniqueIdentifier: 'commodity-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: '',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].filterHeading).toEqual('commodity-major-range-description');
      });

      it('should map the retrieved commodity major ranges to be a SearchFilterCategory with children', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'commodity-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
          ])
          .and.returnValue(of([{ description: 'commodity-major-range-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.commodity,
            {
              tSIUniqueIdentifier: 'commodity-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: '',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].hasChildren).toBeTruthy();
      });

      it('should map the retrieved commodity major ranges to be a SearchFilterCategory with id', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'commodity-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
          ])
          .and.returnValue(of([{ description: 'commodity-major-range-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.commodity,
            {
              tSIUniqueIdentifier: 'commodity-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: '',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].id).toEqual(jasmine.any(String));
      });
    });

    describe('Commodity Major Range', () => {
      it('should retrieve a list of commodity minor ranges for the commodity major range and parent commodity identifier', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine.createSpy('getProductCategories').and.returnValue(EMPTY);

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.commodityCodeMajor,
            {
              tSIUniqueIdentifier: 'commodity-major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
            } as TSIUniqueIdentifierPair,
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: 'commodity-identifier',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((filters) => {});

        expect(luckinsSearchService.getProductCategories).toHaveBeenCalledWith([
          {
            tSIUniqueIdentifier: 'commodity-identifier',
            tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
          },
          {
            tSIUniqueIdentifier: 'commodity-major-range-identifier',
            tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
          },
        ]);
      });

      it('should map the retrieved commodity minor ranges to be a SearchFilterCategory with a key of "commodity-minor-range"', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'commodity-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
            {
              tSIUniqueIdentifier: 'commodity-major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
            },
          ])
          .and.returnValue(
            of([[{ description: 'commodity-minor-range-1' }, { description: 'commodity-miror-range-2' }]])
          );

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.commodityCodeMajor,
            {
              tSIUniqueIdentifier: 'commodity-major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
            } as TSIUniqueIdentifierPair,
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: 'commodity-identifier',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters.every((x) => x.filterKey === CategoryFilterKeys.commodityCodeMinor)).toBeTruthy();
      });

      it('should map the retrieved minor ranges to be a SearchFilterCategory with a value made up of the minor range code and luckinsIdentifierType', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'commodity-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
            {
              tSIUniqueIdentifier: 'commodity-major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
            },
          ])
          .and.returnValue(of([{ code: 'commodity-minor-range-code-1' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.commodityCodeMajor,
            {
              tSIUniqueIdentifier: 'commodity-major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
            } as TSIUniqueIdentifierPair,
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: 'commodity-identifier',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].filterValue).toEqual({
          tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MINOR,
          tSIUniqueIdentifier: 'commodity-minor-range-code-1',
        });
      });

      it('should map the retrieved minor ranges to be a SearchFilterCategory with a heading', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'commodity-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
            {
              tSIUniqueIdentifier: 'commodity-major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
            },
          ])
          .and.returnValue(of([{ description: 'commodity-minor-range-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.commodityCodeMajor,
            {
              tSIUniqueIdentifier: 'commodity-major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
            } as TSIUniqueIdentifierPair,
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: 'commodity-identifier',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].filterHeading).toEqual('commodity-minor-range-description');
      });

      it('should map the retrieved minor ranges to be a SearchFilterCategory with children', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'commodity-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
            {
              tSIUniqueIdentifier: 'commodity-major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
            },
          ])
          .and.returnValue(of([{ description: 'commodity-minor-range-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.commodityCodeMajor,
            {
              tSIUniqueIdentifier: 'commodity-major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
            } as any,
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: 'commodity-identifier',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].hasChildren).toBeTruthy();
      });

      it('should map the retrieved minor ranges to be a SearchFilterCategory with id', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'commodity-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
            {
              tSIUniqueIdentifier: 'commodity-major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
            },
          ])
          .and.returnValue(of([{ description: 'commodity-minor-range-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.commodityCodeMajor,
            {
              tSIUniqueIdentifier: 'commodity-major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
            } as any,
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: 'commodity-identifier',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].id).toEqual(jasmine.any(String));
      });
    });

    describe('Commodity Minor Range', () => {
      it('should retrieve a list of manufacturers', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine.createSpy('getProductCategories').and.returnValue(EMPTY);

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.commodityCodeMinor,
            {
              tSIUniqueIdentifier: 'commodity-minor-range-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MINOR,
            },
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: 'commodity-identifer',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
                },
              },
              {
                filterValue: {
                  tSIUniqueIdentifier: 'commodity-major-range-identifer',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((filters) => {});

        expect(luckinsSearchService.getProductCategories).toHaveBeenCalledWith([
          {
            tSIUniqueIdentifier: 'commodity-identifer',
            tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
          },
          {
            tSIUniqueIdentifier: 'commodity-major-range-identifer',
            tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
          },
          {
            tSIUniqueIdentifier: 'commodity-minor-range-identifer',
            tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MINOR,
          },
        ]);
      });

      it('should map the retrieved manufacturers to be a SearchFilterCategory with a key of "manufacturer"', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'commodity-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
            {
              tSIUniqueIdentifier: 'commodity-major-range-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
            },
            {
              tSIUniqueIdentifier: 'commodity-minor-range-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MINOR,
            },
          ])
          .and.returnValue(of([[{ description: 'manufacturer-1' }, { description: 'manufacturer-2' }]]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.commodityCodeMinor,
            {
              tSIUniqueIdentifier: 'commodity-minor-range-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MINOR,
            },
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: 'commodity-identifer',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
                },
              },
              {
                filterValue: {
                  tSIUniqueIdentifier: 'commodity-major-range-identifer',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters.every((x) => x.filterKey === CategoryFilterKeys.manufacturer)).toBeTruthy();
      });

      it('should map the retrieved manufacturers to be a SearchFilterCategory with a value made up of the manufacturer code and luckinsIdentifierType', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'commodity-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
            {
              tSIUniqueIdentifier: 'commodity-major-range-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
            },
            {
              tSIUniqueIdentifier: 'commodity-minor-range-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MINOR,
            },
          ])
          .and.returnValue(of([{ code: 'manufacturer-code-1' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.commodityCodeMinor,
            {
              tSIUniqueIdentifier: 'commodity-minor-range-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MINOR,
            },
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: 'commodity-identifer',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
                },
              },
              {
                filterValue: {
                  tSIUniqueIdentifier: 'commodity-major-range-identifer',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].filterValue).toEqual({
          tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
          tSIUniqueIdentifier: 'manufacturer-code-1',
        });
      });

      it('should map the retrieved manufacturers to be a SearchFilterCategory with a heading', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'commodity-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
            {
              tSIUniqueIdentifier: 'commodity-major-range-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
            },
            {
              tSIUniqueIdentifier: 'commodity-minor-range-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MINOR,
            },
          ])
          .and.returnValue(of([{ description: 'manufacturer-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.commodityCodeMinor,
            {
              tSIUniqueIdentifier: 'commodity-minor-range-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MINOR,
            },
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: 'commodity-identifer',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
                },
              },
              {
                filterValue: {
                  tSIUniqueIdentifier: 'commodity-major-range-identifer',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].filterHeading).toEqual('manufacturer-description');
      });

      it('should map the retrieved manufacturers to be a SearchFilterCategory with children', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'commodity-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
            {
              tSIUniqueIdentifier: 'commodity-major-range-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
            },
            {
              tSIUniqueIdentifier: 'commodity-minor-range-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MINOR,
            },
          ])
          .and.returnValue(of([{ description: 'manufacturer-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.commodityCodeMinor,
            {
              tSIUniqueIdentifier: 'commodity-minor-range-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MINOR,
            },
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: 'commodity-identifer',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
                },
              },
              {
                filterValue: {
                  tSIUniqueIdentifier: 'commodity-major-range-identifer',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].hasChildren).toBeTruthy();
      });

      it('should map the retrieved manufacturers to be a SearchFilterCategory with id', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'commodity-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
            },
            {
              tSIUniqueIdentifier: 'commodity-major-range-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
            },
            {
              tSIUniqueIdentifier: 'commodity-minor-range-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MINOR,
            },
          ])
          .and.returnValue(of([{ description: 'manufacturer-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.commodityCodeMinor,
            {
              tSIUniqueIdentifier: 'commodity-minor-range-identifer',
              tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MINOR,
            },
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: 'commodity-identifer',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
                },
              },
              {
                filterValue: {
                  tSIUniqueIdentifier: 'commodity-major-range-identifer',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_MAJOR,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].id).toEqual(jasmine.any(String));
      });
    });

    describe('Manufacturers', () => {
      it('should retrieve a list of manufacturers', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine.createSpy('getProductCategories').and.returnValue(EMPTY);

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        subject
          .loadFilterSubCategories(CategoryFilterKeys.manufacturers, {
            tSIUniqueIdentifier: '',
            tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
          })
          .subscribe((filters) => {});

        expect(luckinsSearchService.getProductCategories).toHaveBeenCalledWith([
          { tSIUniqueIdentifier: '', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER },
        ]);
      });

      it('should map the retrieved manufacturers to be a SearchFilterCategory with a key of "manufacturer"', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([{ tSIUniqueIdentifier: '', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER }])
          .and.returnValue(of([[{ description: 'manufacturer-1' }, { description: 'manufacturer-2' }]]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.manufacturers,
            { tSIUniqueIdentifier: '', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER },
            []
          )
          .subscribe((results) => (filters = results));

        expect(filters.every((x) => x.filterKey === CategoryFilterKeys.manufacturer)).toBeTruthy();
      });

      it('should map the retrieved manufacturers to be a SearchFilterCategory with a value made up of the manufacturer code and luckinsIdentifierType', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([{ tSIUniqueIdentifier: '', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER }])
          .and.returnValue(of([{ code: 'manufacturer-code-1' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(CategoryFilterKeys.manufacturers, {
            tSIUniqueIdentifier: '',
            tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
          })
          .subscribe((results) => (filters = results));

        expect(filters[0].filterValue).toEqual({
          tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
          tSIUniqueIdentifier: 'manufacturer-code-1',
        });
      });

      it('should map the retrieved manufacturers to be a SearchFilterCategory with a heading', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([{ tSIUniqueIdentifier: '', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER }])
          .and.returnValue(of([{ description: 'manufacturer-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(CategoryFilterKeys.manufacturers, {
            tSIUniqueIdentifier: '',
            tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
          })
          .subscribe((results) => (filters = results));

        expect(filters[0].filterHeading).toEqual('manufacturer-description');
      });

      it('should map the retrieved manufacturers to be a SearchFilterCategory with children', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([{ tSIUniqueIdentifier: '', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER }])
          .and.returnValue(of([{ description: 'manufacturer-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(CategoryFilterKeys.manufacturers, {
            tSIUniqueIdentifier: '',
            tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
          })
          .subscribe((results) => (filters = results));

        expect(filters[0].hasChildren).toBeTruthy();
      });

      it('should map the retrieved manufacturers to be a SearchFilterCategory with id', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([{ tSIUniqueIdentifier: '', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER }])
          .and.returnValue(of([{ description: 'manufacturer-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(CategoryFilterKeys.manufacturers, {
            tSIUniqueIdentifier: '',
            tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
          })
          .subscribe((results) => (filters = results));

        expect(filters[0].id).toEqual(jasmine.any(String));
      });
    });

    describe('Manufacturer', () => {
      it('should retrieve a list of major ranges for the manufacturer identifier', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine.createSpy('getProductCategories').and.returnValue(EMPTY);

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.manufacturer,
            { tSIUniqueIdentifier: 'identifier', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER },
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: '',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((filters) => {});

        expect(luckinsSearchService.getProductCategories).toHaveBeenCalledWith([
          { tSIUniqueIdentifier: 'identifier', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER },
        ]);
      });

      it('should map the retrieved major ranges to be a SearchFilterCategory with a key of "major-range"', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            { tSIUniqueIdentifier: 'identifier', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER },
          ])
          .and.returnValue(of([[{ description: 'major-range-1' }, { description: 'major-range-2' }]]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.manufacturer,
            { tSIUniqueIdentifier: 'identifier', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER },
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: '',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters.every((x) => x.filterKey === CategoryFilterKeys.majorRange)).toBeTruthy();
      });

      it('should map the retrieved manufacturers to be a SearchFilterCategory with a value made up of the manufacturer code and luckinsIdentifierType', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            { tSIUniqueIdentifier: 'identifier', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER },
          ])
          .and.returnValue(of([{ code: 'major-range-code-1' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.manufacturer,
            { tSIUniqueIdentifier: 'identifier', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER },
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: '',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].filterValue).toEqual({
          tSIUniqueIdentifierType: LuckinsIdentifierType.PRODUCT_RANGE_MAJOR,
          tSIUniqueIdentifier: 'major-range-code-1',
        });
      });

      it('should map the retrieved major ranges to be a SearchFilterCategory with a heading', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            { tSIUniqueIdentifier: 'identifier', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER },
          ])
          .and.returnValue(of([{ description: 'major-range-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.manufacturer,
            { tSIUniqueIdentifier: 'identifier', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER },
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: '',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].filterHeading).toEqual('major-range-description');
      });

      it('should map the retrieved major ranges to be a SearchFilterCategory with children', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            { tSIUniqueIdentifier: 'identifier', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER },
          ])
          .and.returnValue(of([{ description: 'major-range-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.manufacturer,
            { tSIUniqueIdentifier: 'identifier', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER },
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: '',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].hasChildren).toBeTruthy();
      });

      it('should map the retrieved major ranges to be a SearchFilterCategory with id', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            { tSIUniqueIdentifier: 'identifier', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER },
          ])
          .and.returnValue(of([{ description: 'major-range-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.manufacturer,
            { tSIUniqueIdentifier: 'identifier', tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER },
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: '',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].id).toEqual(jasmine.any(String));
      });
    });

    describe('Major Range', () => {
      it('should retrieve a list of minor ranges for the major range and parent manufacturer identifier', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine.createSpy('getProductCategories').and.returnValue(EMPTY);

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.majorRange,
            {
              tSIUniqueIdentifier: 'major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.PRODUCT_RANGE_MAJOR,
            } as any,
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: 'manufacturer-identifier',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((filters) => {});

        expect(luckinsSearchService.getProductCategories).toHaveBeenCalledWith([
          {
            tSIUniqueIdentifier: 'manufacturer-identifier',
            tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
          },
          {
            tSIUniqueIdentifier: 'major-range-identifier',
            tSIUniqueIdentifierType: LuckinsIdentifierType.PRODUCT_RANGE_MAJOR,
          },
        ]);
      });

      it('should map the retrieved minor ranges to be a SearchFilterCategory with a key of "minor-range"', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'manufacturer-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
            },
            {
              tSIUniqueIdentifier: 'major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.PRODUCT_RANGE_MAJOR,
            },
          ])
          .and.returnValue(of([[{ description: 'major-range-1' }, { description: 'major-range-2' }]]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.majorRange,
            {
              tSIUniqueIdentifier: 'major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.PRODUCT_RANGE_MAJOR,
            } as any,
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: 'manufacturer-identifier',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters.every((x) => x.filterKey === CategoryFilterKeys.minorRange)).toBeTruthy();
      });

      it('should map the retrieved minor ranges to be a SearchFilterCategory with a value made up of the minor range code and luckinsIdentifierType', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'manufacturer-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
            },
            {
              tSIUniqueIdentifier: 'major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.PRODUCT_RANGE_MAJOR,
            },
          ])
          .and.returnValue(of([{ code: 'minor-range-code-1' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.majorRange,
            {
              tSIUniqueIdentifier: 'major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.PRODUCT_RANGE_MAJOR,
            } as any,
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: 'manufacturer-identifier',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].filterValue).toEqual({
          tSIUniqueIdentifierType: LuckinsIdentifierType.PRODUCT_RANGE_MINOR,
          tSIUniqueIdentifier: 'minor-range-code-1',
        });
      });

      it('should map the retrieved minor ranges to be a SearchFilterCategory with a heading', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'manufacturer-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
            },
            {
              tSIUniqueIdentifier: 'major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.PRODUCT_RANGE_MAJOR,
            },
          ])
          .and.returnValue(of([{ description: 'minor-range-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.majorRange,
            {
              tSIUniqueIdentifier: 'major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.PRODUCT_RANGE_MAJOR,
            } as any,
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: 'manufacturer-identifier',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].filterHeading).toEqual('minor-range-description');
      });

      it('should map the retrieved minor ranges to be a SearchFilterCategory with no children', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'manufacturer-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
            },
            {
              tSIUniqueIdentifier: 'major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.PRODUCT_RANGE_MAJOR,
            },
          ])
          .and.returnValue(of([{ description: 'minor-range-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.majorRange,
            {
              tSIUniqueIdentifier: 'major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.PRODUCT_RANGE_MAJOR,
            } as any,
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: 'manufacturer-identifier',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].hasChildren).toBeFalsy();
      });

      it('should map the retrieved minor ranges to be a SearchFilterCategory with id', () => {
        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getProductCategories = jasmine
          .createSpy('getProductCategories')
          .withArgs([
            {
              tSIUniqueIdentifier: 'manufacturer-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
            },
            {
              tSIUniqueIdentifier: 'major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.PRODUCT_RANGE_MAJOR,
            },
          ])
          .and.returnValue(of([{ description: 'minor-range-description' }]));

        const subject = TestBed.inject(LuckinsSearchAdapter) as LuckinsSearchAdapter;

        let filters: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(
            CategoryFilterKeys.majorRange,
            {
              tSIUniqueIdentifier: 'major-range-identifier',
              tSIUniqueIdentifierType: LuckinsIdentifierType.PRODUCT_RANGE_MAJOR,
            } as any,
            [
              {
                filterValue: {
                  tSIUniqueIdentifier: 'manufacturer-identifier',
                  tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
                },
              },
            ] as SearchFilterCategory[]
          )
          .subscribe((results) => (filters = results));

        expect(filters[0].id).toEqual(jasmine.any(String));
      });
    });
  });
  describe('Results Filtering', () => {
    it('should be configured to not support results filtering', () => {
      const subject = TestBed.inject(LuckinsSearchAdapter);
      expect(subject.resultsFilteringSupported).toEqual(false);
    });
  });
});
