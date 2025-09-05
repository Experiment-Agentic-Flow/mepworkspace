import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of, throwError } from 'rxjs';

import {
  PagedSearchParams,
  ResultFilterCategory,
  SearchFilterCategory,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { SearchResponse } from '@hcworkspace/shared/content/provider/model';
import {
  DiscoveryItem,
  DiscoveryItemResponse,
  DiscoveryPropertyFilter,
  DiscoveryResultFilterResponse,
  DiscoverySearchFilter,
  ProductClassification,
} from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { DiscoverySearchService } from '../services/discovery-search.service';
import { DiscoverySearchAdapter } from './discovery-search.adapter';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

describe('DiscoverySearchAdapter', () => {
  let searchOptions: DiscoverySearchFilter;
  let contentFilters: DiscoveryPropertyFilter[];

  beforeEach(() => {
    jest.resetAllMocks();
    contentFilters = [];
    const discoverySearchServiceStub = MockService(DiscoverySearchService, {
      search(pageNumber: number, pageSize: number, searchOptions: DiscoverySearchFilter) {
        return EMPTY;
      },
      getResultFilters(fields, searchOptions) {
        return EMPTY;
      },
    });
    const toastServiceStub = MockService(MepToastService, {
      error() {},
    });
    searchOptions = <DiscoverySearchFilter>{
      filters: [],
      search: {
        mode: 'end',
        text: undefined,
      },
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        {
          provide: DiscoverySearchAdapter,
          useFactory: () =>
            new DiscoverySearchAdapter(
              discoverySearchServiceStub,
              toastServiceStub,
              contentFilters,
              [],
              LaborUnits.TrimbleLabor
            ),
        },
        { provide: DiscoverySearchService, useFactory: () => discoverySearchServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(DiscoverySearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured to support category search', () => {
    const subject = TestBed.inject(DiscoverySearchAdapter);
    expect(subject.filterCategoriesSupported).toBeTruthy();
  });

  it('should be configured to return perform server side paging', () => {
    const subject = TestBed.inject(DiscoverySearchAdapter) as DiscoverySearchAdapter;
    expect(subject.paginationMode).toEqual('server');
  });

  describe('Keyword Search', () => {
    it('should be configured to support keyword search', () => {
      const subject = TestBed.inject(DiscoverySearchAdapter);
      expect(subject.keywordSearchSupported).toEqual(true);
    });

    describe('runPagedSearchQuery', () => {
      it('should search with some keyword return paged results with price labor unit enabled', () => {
        const searchResponse = <SearchResponse<DiscoveryItemResponse>>{
          totalItems: 100,
          items: [
            {
              componentId: 'component-id-1',
              componentName: 'component-name-1',
              references: {
                catalogNumber: 'catalog-number-1',
              },
              product: {
                class: 'class-1',
                description: 'description-1',
                manufacturerName: 'manufacturer-name-1',
              },
              attributes: {
                measureType: 'measure-type-1',
                material: 'material-1',
                color: 'color-1',
                finish: 'finish-1',
              },
              contributors: [
                {
                  provider: 'traser',
                  data: {
                    column3Price: 1000,
                    uomQuantity: 100,
                  },
                },
                {
                  provider: 'accubid',
                  data: {
                    accubidLabor: 100,
                    uomQuantity: 10,
                  },
                },
              ],
            },
          ],
        };
        const discoverySearchService = TestBed.inject(DiscoverySearchService);
        searchOptions.search.text = 'steel';
        jest.spyOn(discoverySearchService, 'search').mockImplementation((pageNumber, pageSize, searchOptions) => {
          if (pageNumber === 1 && pageSize === 100 && searchOptions === searchOptions) {
            return of(searchResponse);
          }
        });
        jest.spyOn(discoveryItemMapper, 'mapToDiscoveryItem').mockImplementation((item, laborUnit) => {
          if (item === searchResponse.items[0] && laborUnit === LaborUnits.TrimbleLabor) {
            return {
              catalogNumber: 'catalog-number-1',
              id: 'component-id-1',
              itemDescription: 'description-1',
              itemType: 'class-1',
              installationType: 'installation-type-1',
              laborHours: 1000,
              laborQuantity: 0,
              manufacturerName: 'manufacturer-name-1',
              measureType: 'measure-type-1',
              size: 'component-name-1',
              priceQuantity: 0,
              unitPrice: 1000,
              modelSources: [],
              laborValues: {},
              material: 'material-1',
              color: 'color-1',
              finish: 'finish-1',
            };
          }
        });

        const subject = TestBed.inject(DiscoverySearchAdapter);
        const emits = [];
        subject
          .runPagedSearchQuery(<PagedSearchParams>{
            pageNumber: 1,
            pageSize: 100,
            searchTerm: 'steel',
          })
          .subscribe((response) => emits.push(response));

        expect(emits[0].totalCount).toEqual(100);
        expect(emits[0].data).toEqual(<DiscoveryItem[]>[
          {
            catalogNumber: 'catalog-number-1',
            id: 'component-id-1',
            itemDescription: 'description-1',
            itemType: 'class-1',
            installationType: 'installation-type-1',
            laborHours: 1000,
            laborQuantity: 0,
            manufacturerName: 'manufacturer-name-1',
            measureType: 'measure-type-1',
            size: 'component-name-1',
            priceQuantity: 0,
            unitPrice: 1000,
            modelSources: [],
            laborValues: {},
            material: 'material-1',
            color: 'color-1',
            finish: 'finish-1',
          },
        ]);
      });

      it('should search with some keyword and result filters return paged results', () => {
        const resultFilters = [
          { filterKey: 'manufacturerName', filterItems: ['manufacturer1', 'manufacturer2'] },
          { filterKey: 'componentName', filterItems: ['1 x 2" x 3', '4 x 5 x 6', 'NULL'] },
        ] as Array<ResultFilterCategory>;
        const searchReponse = <SearchResponse<DiscoveryItemResponse>>{
          totalItems: 100,
          items: [
            {
              componentId: 'component-id-1',
              componentName: 'NULL',
              references: {
                catalogNumber: 'catalog-number-1',
              },
              product: {
                class: 'class-1',
                description: 'description-1',
                manufacturerName: 'manufacturer-name-1',
              },
              attributes: {
                measureType: 'measure-type-1',
                material: 'material-1',
                finish: 'finish-1',
                color: 'color-1',
              },
              contributors: [
                {
                  provider: 'traser',
                  data: {
                    column3Price: 1000,
                    uomQuantity: 100,
                  },
                },
                {
                  provider: 'accubid',
                  data: {
                    accubidLabor: 100,
                    uomQuantity: 10,
                  },
                },
              ],
            },
            {
              componentId: 'component-id-2',
              componentName: '1 x 2" x 3',
              references: {
                catalogNumber: 'catalog-number-2',
              },
              product: {
                class: 'class-2',
                description: 'description-2',
                manufacturerName: 'manufacturer-name-2',
              },
              attributes: {
                measureType: 'measure-type-2',
                material: 'material-2',
                finish: 'finish-2',
                color: 'color-2',
              },
              contributors: [
                {
                  provider: 'traser',
                  data: {
                    column3Price: 1000,
                    uomQuantity: 100,
                  },
                },
                {
                  provider: 'accubid',
                  data: {
                    accubidLabor: 100,
                    uomQuantity: 10,
                  },
                },
              ],
            },
          ],
        };
        const discoverySearchService = TestBed.inject(DiscoverySearchService);
        searchOptions = {
          ...searchOptions,
          filters: [
            ...searchOptions.filters,
            { property: 'manufacturerName', values: ['manufacturer1', 'manufacturer2'] },
            { property: 'componentName', values: ['1 x 2\\" x 3', '4 x 5 x 6', 'NULL'] },
          ],
        };
        searchOptions.search.text = 'steel';
        jest.spyOn(discoverySearchService, 'search').mockImplementation((pageNumber, pageSize, searchOptions) => {
          if (pageNumber === 1 && pageSize === 100 && searchOptions === searchOptions) {
            return of(searchReponse);
          }
        });
        jest.spyOn(discoveryItemMapper, 'mapToDiscoveryItem').mockImplementation((item, laborUnit) => {
          if (item === searchReponse.items[0] && laborUnit === LaborUnits.TrimbleLabor) {
            return {
              catalogNumber: 'catalog-number-1',
              id: 'component-id-1',
              itemDescription: 'description-1',
              itemType: 'class-1',
              installationType: 'installation-type-1',
              laborHours: 100,
              laborQuantity: 10,
              manufacturerName: 'manufacturer1',
              measureType: 'measure-type-1',
              size: 'No Size',
              priceQuantity: 100,
              unitPrice: 1000,
              modelSources: [],
              laborValues: {},
              material: 'material-1',
              finish: 'finish-1',
              color: 'color-1',
            };
          }
          if (item === searchReponse.items[1] && laborUnit === LaborUnits.TrimbleLabor) {
            return {
              catalogNumber: 'catalog-number-2',
              id: 'component-id-2',
              itemDescription: 'description-2',
              itemType: 'class-2',
              installationType: 'installation-type-2',
              laborHours: 100,
              laborQuantity: 10,
              manufacturerName: 'manufacturer2',
              measureType: 'measure-type-2',
              size: '1 x 2" x 3',
              priceQuantity: 100,
              unitPrice: 1000,
              modelSources: [],
              laborValues: {},
              material: 'material-2',
              finish: 'finish-2',
              color: 'color-2',
            };
          }
        });

        const subject = TestBed.inject(DiscoverySearchAdapter);
        const emits = [];
        subject
          .runPagedSearchQuery(<PagedSearchParams>{
            pageNumber: 1,
            pageSize: 100,
            searchTerm: 'steel',
            resultFilters,
          })
          .subscribe((response) => emits.push(response));

        expect(emits[0].totalCount).toEqual(100);
        expect(emits[0].data.length).toEqual(2);
        expect(emits[0].data).toEqual(<DiscoveryItem[]>[
          {
            catalogNumber: 'catalog-number-1',
            id: 'component-id-1',
            itemDescription: 'description-1',
            itemType: 'class-1',
            installationType: 'installation-type-1',
            laborHours: 100,
            laborQuantity: 10,
            manufacturerName: 'manufacturer1',
            measureType: 'measure-type-1',
            size: 'No Size',
            priceQuantity: 100,
            unitPrice: 1000,
            modelSources: [],
            laborValues: {},
            material: 'material-1',
            finish: 'finish-1',
            color: 'color-1',
          },
          {
            catalogNumber: 'catalog-number-2',
            id: 'component-id-2',
            itemDescription: 'description-2',
            itemType: 'class-2',
            installationType: 'installation-type-2',
            laborHours: 100,
            laborQuantity: 10,
            manufacturerName: 'manufacturer2',
            measureType: 'measure-type-2',
            size: '1 x 2" x 3',
            priceQuantity: 100,
            unitPrice: 1000,
            modelSources: [],
            laborValues: {},
            material: 'material-2',
            finish: 'finish-2',
            color: 'color-2',
          },
        ]);
      });

      it('should search with the provided topaz value that already contains escaped character for double quotes', () => {
        const searchService = TestBed.inject(DiscoverySearchService);
        const searchSpy = jest.spyOn(searchService, 'search').mockReturnValue(of({ items: [] } as any));
        const subject = TestBed.inject(DiscoverySearchAdapter);

        subject
          .runPagedSearchQuery(<PagedSearchParams>{
            pageNumber: 1,
            pageSize: 100,
            searchTerm: '',
            filters: [{ filterKey: 'componentName', filterValue: ['12\" H x 36\" W'] }],
          })
          .subscribe();

        expect(searchSpy).toHaveBeenCalledWith(
          1,
          100,
          expect.objectContaining({ filters: [{ property: 'componentName', values: ['12\" H x 36\" W'] }] })
        );
      });

      it('should return empty result set when search return null value', () => {
        const resultFilters = [
          { filterKey: 'manufacturerName', filterItems: ['manufacturer1', 'manufacturer2'] },
          { filterKey: 'componentName', filterItems: ['1 x 2" x 3', '4 x 5 x 6', 'NULL'] },
        ] as Array<ResultFilterCategory>;
        const discoverySearchService = TestBed.inject(DiscoverySearchService);
        searchOptions = {
          ...searchOptions,
          filters: [
            ...searchOptions.filters,
            { property: 'manufacturerName', values: ['manufacturer1', 'manufacturer2'] },
            { property: 'componentName', values: ['1 x 2\\" x 3', '4 x 5 x 6', 'NULL'] },
          ],
        };
        searchOptions.search.text = 'steel';
        jest.spyOn(discoverySearchService, 'search').mockImplementation((pageNumber, pageSize, searchOptions) => {
          if (pageNumber === 1 && pageSize === 100 && searchOptions === searchOptions) {
            return of(null);
          }
        });

        const subject = TestBed.inject(DiscoverySearchAdapter);
        const emits = [];
        subject
          .runPagedSearchQuery(<PagedSearchParams>{
            pageNumber: 1,
            pageSize: 100,
            searchTerm: 'steel',
            resultFilters,
          })
          .subscribe((response) => emits.push(response));

        expect(emits[0].totalCount).toEqual(0);
        expect(emits[0].data.length).toEqual(0);
      });

      it('should perorm a search using the specified category filters that have a value', () => {
        const searchService = TestBed.inject(DiscoverySearchService);
        const searchSpy = jest.spyOn(searchService, 'search').mockReturnValue(of({ items: [] } as any));
        const subject = TestBed.inject(DiscoverySearchAdapter);

        subject
          .runPagedSearchQuery(<PagedSearchParams>{
            pageNumber: 1,
            pageSize: 100,
            searchTerm: '',
            filters: [
              { filterKey: 'manufacturer', filterValue: ['3M'] },
              { filterKey: 'componantGroup', filterValue: null },
            ],
          })
          .subscribe();

        expect(searchSpy).toHaveBeenCalledWith(
          expect.anything(),
          expect.anything(),
          expect.objectContaining({ filters: [{ property: 'manufacturer', values: ['3M'] }] })
        );
      });

      it('should a search using the specified category filters', () => {
        const searchService = TestBed.inject(DiscoverySearchService);
        const searchSpy = jest.spyOn(searchService, 'search').mockReturnValue(of({ items: [] } as any));
        const subject = TestBed.inject(DiscoverySearchAdapter);

        subject
          .runPagedSearchQuery(<PagedSearchParams>{
            pageNumber: 1,
            pageSize: 100,
            searchTerm: '',
            filters: [{ filterKey: 'manufacturer', filterValue: ['3M'] }],
          })
          .subscribe();

        expect(searchSpy).toHaveBeenCalledWith(
          expect.anything(),
          expect.anything(),
          expect.objectContaining({ filters: [{ property: 'manufacturer', values: ['3M'] }] })
        );
      });

      describe('Catch Error', () => {
        it('should show error toast when error status code is 400', () => {
          const toastService = TestBed.inject(MepToastService);
          const errorToastSpyOn = jest.spyOn(toastService, 'error');
          const discoverySearchService = TestBed.inject(DiscoverySearchService);
          const error = { status: 400, error: { errors: { '': ['error'] } } };
          searchOptions.search.text = 'steel';
          jest.spyOn(discoverySearchService, 'search').mockImplementation((pageNumber, pageSize, searchOptions) => {
            if (pageNumber === 1 && pageSize === 100 && searchOptions === searchOptions) {
              return throwError(error);
            }
          });

          const subject = TestBed.inject(DiscoverySearchAdapter);
          const emits = [];
          subject
            .runPagedSearchQuery(<PagedSearchParams>{
              pageNumber: 1,
              pageSize: 100,
              searchTerm: 'steel',
            })
            .subscribe(
              () => {},
              (error) => emits.push(error)
            );

          expect(errorToastSpyOn.mock.calls[0][0]).toEqual('error');
          expect(emits[0]).toEqual(error);
        });

        it('should not show error toast when error status code is not 400', () => {
          const toastService = TestBed.inject(MepToastService);
          const errorToastSpyOn = jest.spyOn(toastService, 'error');
          const discoverySearchService = TestBed.inject(DiscoverySearchService);
          const error = { status: 500 };
          searchOptions.search.text = 'steel';
          jest.spyOn(discoverySearchService, 'search').mockImplementation((pageNumber, pageSize, searchOptions) => {
            if (pageNumber === 1 && pageSize === 100 && searchOptions === searchOptions) {
              return throwError(error);
            }
          });

          const subject = TestBed.inject(DiscoverySearchAdapter);
          const emits = [];
          subject
            .runPagedSearchQuery(<PagedSearchParams>{
              pageNumber: 1,
              pageSize: 100,
              searchTerm: 'steel',
            })
            .subscribe(
              () => {},
              (error) => emits.push(error)
            );

          expect(errorToastSpyOn.mock.calls.length).toEqual(0);
          expect(emits[0]).toEqual(error);
        });
      });
    });
  });

  describe('Results Filtering', () => {
    it('should be configured to support results filtering', () => {
      const subject = TestBed.inject(DiscoverySearchAdapter);
      expect(subject.resultsFilteringSupported).toEqual(true);
    });

    describe('loadResultFilters', () => {
      it('should load result filters', () => {
        const subject = TestBed.inject(DiscoverySearchAdapter);
        subject.resultFilters = [
          { filterProperty: 'manufacturerName', filterHeading: 'Manufacturer' },
          { filterProperty: 'productClass', filterHeading: 'Item Type' },
          { filterProperty: 'componentName', filterHeading: 'Size' },
        ];
        const searchOptions = {
          filters: [],
          search: {
            mode: 'end',
            text: 'steel',
          },
        } as DiscoverySearchFilter;
        const resultFilterResponse = {
          items: [
            {
              identifier: 'manufacturerName',
              item: { valueCounts: [{ value: 'manufacturer1' }, { value: 'manufacturer2' }] },
            },
            {
              identifier: 'productClass',
              item: { valueCounts: [{ value: 'item-type-1' }, { value: 'item-type-2' }] },
            },
            {
              identifier: 'componentName',
              item: { valueCounts: [{ value: 'size-1' }, { value: 'size-2' }] },
            },
          ],
        } as DiscoveryResultFilterResponse;
        const discoverySearchService = TestBed.inject(DiscoverySearchService);
        jest.spyOn(discoverySearchService, 'getResultFilters').mockImplementation((fields, searchOptions) => {
          if (
            expect.arrayContaining(['manufacturerName', 'productClass', 'componentName']) &&
            searchOptions === searchOptions
          ) {
            return of(resultFilterResponse);
          }
        });

        const emits = [];
        subject.loadResultFilters('steel').subscribe((result) => emits.push(result));

        expect(emits[0]).toEqual([
          {
            filterKey: 'manufacturerName',
            filterTitle: 'Manufacturer',
            filterItems: ['manufacturer1', 'manufacturer2'],
          },
          {
            filterKey: 'productClass',
            filterTitle: 'Item Type',
            filterItems: ['item-type-1', 'item-type-2'],
          },
          {
            filterKey: 'componentName',
            filterTitle: 'Size',
            filterItems: ['size-1', 'size-2'],
          },
        ] as Array<ResultFilterCategory>);
      });

      it('should set the filterItems to an empty array if valueCounts is null', () => {
        const subject = TestBed.inject(DiscoverySearchAdapter);
        subject.resultFilters = [
          { filterProperty: 'manufacturerName', filterHeading: 'Manufacturer' },
          { filterProperty: 'productClass', filterHeading: 'Item Type' },
          { filterProperty: 'componentName', filterHeading: 'Size' },
        ];
        const searchOptions = {
          filters: [],
          search: {
            mode: 'end',
            text: 'steel',
          },
        } as DiscoverySearchFilter;
        const resultFilterResponse = {
          items: [
            {
              identifier: 'manufacturerName',
              item: { valueCounts: [{ value: 'manufacturer1' }, { value: 'manufacturer2' }] },
            },
            {
              identifier: 'productClass',
              item: { valueCounts: [{ value: 'item-type-1' }, { value: 'item-type-2' }] },
            },
            {
              identifier: 'componentName',
              item: { valueCounts: null },
            },
          ],
        } as DiscoveryResultFilterResponse;
        const discoverySearchService = TestBed.inject(DiscoverySearchService);
        jest.spyOn(discoverySearchService, 'getResultFilters').mockImplementation((fields, searchOptions) => {
          if (
            expect.arrayContaining(['manufacturerName', 'productClass', 'componentName']) &&
            searchOptions === searchOptions
          ) {
            return of(resultFilterResponse);
          }
        });

        const emits = [];
        subject.loadResultFilters('steel').subscribe((result) => emits.push(result));

        expect(emits[0]).toEqual([
          {
            filterKey: 'manufacturerName',
            filterTitle: 'Manufacturer',
            filterItems: ['manufacturer1', 'manufacturer2'],
          },
          {
            filterKey: 'productClass',
            filterTitle: 'Item Type',
            filterItems: ['item-type-1', 'item-type-2'],
          },
          {
            filterKey: 'componentName',
            filterTitle: 'Size',
            filterItems: [],
          },
        ] as Array<ResultFilterCategory>);
      });

      it('should handle the size returned result filter items', () => {
        const subject = TestBed.inject(DiscoverySearchAdapter);
        subject.resultFilters = [{ filterProperty: 'componentName', filterHeading: 'Size' }];
        const searchOptions = {
          filters: [],
          search: {
            mode: 'end',
            text: 'steel',
          },
        } as DiscoverySearchFilter;
        const resultFilterResponse = {
          items: [
            {
              identifier: 'componentName',
              item: { valueCounts: [{ value: 'size-1' }, { value: 'NULL' }] },
            },
          ],
        } as DiscoveryResultFilterResponse;
        const discoverySearchService = TestBed.inject(DiscoverySearchService);
        jest.spyOn(discoverySearchService, 'getResultFilters').mockImplementation((fields, searchOptions) => {
          if (expect.arrayContaining(['componentName']) && searchOptions === searchOptions) {
            return of(resultFilterResponse);
          }
        });
        jest.spyOn(discoveryItemMapper, 'componentSize').mockImplementation((item: DiscoveryItemResponse) => {
          if (item.componentName === 'size-1') {
            return 'size-1';
          }
          if (item.componentName === 'NULL') {
            return 'No Size';
          }
        });

        const emits = [];
        subject.loadResultFilters('steel').subscribe((result) => emits.push(result));

        expect(emits[0]).toEqual([
          { filterKey: 'componentName', filterTitle: 'Size', filterItems: ['No Size', 'size-1'] },
        ] as Array<ResultFilterCategory>);
      });

      it('should sort returned result filter items', () => {
        const subject = TestBed.inject(DiscoverySearchAdapter);
        subject.resultFilters = [
          { filterProperty: 'manufacturerName', filterHeading: 'Manufacturer' },
          { filterProperty: 'productClass', filterHeading: 'Item Type' },
          { filterProperty: 'componentName', filterHeading: 'Size' },
        ];
        const searchOptions = {
          filters: [],
          search: {
            mode: 'end',
            text: 'steel',
          },
        } as DiscoverySearchFilter;
        const resultFilterResponse = {
          items: [
            {
              identifier: 'manufacturerName',
              item: { valueCounts: [{ value: 'manufacturer2' }, { value: 'manufacturer1' }] },
            },
            {
              identifier: 'productClass',
              item: { valueCounts: [{ value: 'item-type-2' }, { value: 'item-type-1' }] },
            },
            {
              identifier: 'componentName',
              item: { valueCounts: [{ value: '2 x 1"' }, { value: '1 x 5"' }] },
            },
          ],
        } as DiscoveryResultFilterResponse;
        const discoverySearchService = TestBed.inject(DiscoverySearchService);
        jest.spyOn(discoverySearchService, 'getResultFilters').mockImplementation((fields, searchOptions) => {
          if (
            expect.arrayContaining(['manufacturerName', 'productClass', 'componentName']) &&
            searchOptions === searchOptions
          ) {
            return of(resultFilterResponse);
          }
        });

        jest
          .spyOn(discoveryItemMapper, 'componentSize')
          .mockImplementation((item: DiscoveryItemResponse) => item.componentName);

        const emits = [];
        subject.loadResultFilters('steel').subscribe((result) => emits.push(result));

        expect(emits[0]).toEqual([
          {
            filterKey: 'manufacturerName',
            filterTitle: 'Manufacturer',
            filterItems: ['manufacturer1', 'manufacturer2'],
          },
          {
            filterKey: 'productClass',
            filterTitle: 'Item Type',
            filterItems: ['item-type-1', 'item-type-2'],
          },
          {
            filterKey: 'componentName',
            filterTitle: 'Size',
            filterItems: ['1 x 5"', '2 x 1"'],
          },
        ] as Array<ResultFilterCategory>);
      });

      it('should throw error if result filter fields are empty', () => {
        const subject = TestBed.inject(DiscoverySearchAdapter);

        const emits = [];
        subject.loadResultFilters('steel').subscribe(
          () => {},
          (error) => emits.push(error)
        );

        expect(emits[0]).toEqual('Result filter fields are required.');
      });

      it('should load result filters for drilldown search', () => {
        const subject = TestBed.inject(DiscoverySearchAdapter);
        subject.resultFilters = [
          { filterProperty: 'manufacturerName', filterHeading: 'Manufacturer' },
          { filterProperty: 'productClass', filterHeading: 'Item Type' },
          { filterProperty: 'componentName', filterHeading: 'Size' },
        ];
        const searchOptions = {
          filters: [{ property: 'productClass', values: ['product-class-1'] }],
          search: {
            mode: 'end',
            text: '',
          },
        } as DiscoverySearchFilter;
        const resultFilterResponse = {
          items: [
            {
              identifier: 'manufacturerName',
              item: { valueCounts: [{ value: 'manufacturer1' }, { value: 'manufacturer2' }] },
            },
            {
              identifier: 'productClass',
              item: { valueCounts: [{ value: 'item-type-1' }, { value: 'item-type-2' }] },
            },
            {
              identifier: 'componentName',
              item: { valueCounts: [{ value: 'size-1' }, { value: 'size-2' }] },
            },
          ],
        } as DiscoveryResultFilterResponse;
        const discoverySearchService = TestBed.inject(DiscoverySearchService);
        jest.spyOn(discoverySearchService, 'getResultFilters').mockImplementation((fields, searchOptions) => {
          if (
            expect.arrayContaining(['manufacturerName', 'productClass', 'componentName']) &&
            searchOptions === searchOptions
          ) {
            return of(resultFilterResponse);
          }
        });

        jest
          .spyOn(discoveryItemMapper, 'componentSize')
          .mockImplementation((item: DiscoveryItemResponse) => item.componentName);

        const emits = [];
        subject
          .loadResultFilters('', [
            { filterKey: 'productClass', filterValue: ['product-class-1'] } as SearchFilterCategory,
          ])
          .subscribe((result) => emits.push(result));

        expect(emits[0]).toEqual([
          {
            filterKey: 'manufacturerName',
            filterTitle: 'Manufacturer',
            filterItems: ['manufacturer1', 'manufacturer2'],
          },
          {
            filterKey: 'productClass',
            filterTitle: 'Item Type',
            filterItems: ['item-type-1', 'item-type-2'],
          },
          {
            filterKey: 'componentName',
            filterTitle: 'Size',
            filterItems: ['size-1', 'size-2'],
          },
        ] as Array<ResultFilterCategory>);
      });

      describe('Catch Error', () => {
        it('should show error toast when error status code is 400', () => {
          const toastService = TestBed.inject(MepToastService);
          const errorToastSpyOn = jest.spyOn(toastService, 'error');
          const error = { status: 400, error: { errors: { '': ['error'] } } };
          const subject = TestBed.inject(DiscoverySearchAdapter);
          subject.resultFilters = [{ filterProperty: 'manufacturerName', filterHeading: 'Manufacturer' }];
          const searchOptions = {
            filters: [],
            search: {
              mode: 'end',
              text: 'steel',
            },
          } as DiscoverySearchFilter;
          const discoverySearchService = TestBed.inject(DiscoverySearchService);
          jest.spyOn(discoverySearchService, 'getResultFilters').mockImplementation((fields, searchOptions) => {
            if (expect.arrayContaining(['manufacturerName']) && searchOptions === searchOptions) {
              return throwError(error);
            }
          });

          const emits = [];
          subject.loadResultFilters('steel').subscribe(
            () => {},
            (error) => emits.push(error)
          );

          expect(errorToastSpyOn.mock.calls[0][0]).toEqual('error');
          expect(emits[0]).toEqual(error);
        });

        it('should not show error toast when error status code is not 400', () => {
          const toastService = TestBed.inject(MepToastService);
          const errorToastSpyOn = jest.spyOn(toastService, 'error');
          const error = { status: 500 };
          const subject = TestBed.inject(DiscoverySearchAdapter);
          subject.resultFilters = [{ filterProperty: 'manufacturerName', filterHeading: 'Manufacturer' }];
          const searchOptions = {
            filters: [],
            search: {
              mode: 'end',
              text: 'steel',
            },
          } as DiscoverySearchFilter;
          const discoverySearchService = TestBed.inject(DiscoverySearchService);
          jest.spyOn(discoverySearchService, 'getResultFilters').mockImplementation((fields, searchOptions) => {
            if (expect.arrayContaining(['manufacturerName']) && searchOptions === searchOptions) {
              return throwError(error);
            }
          });

          const emits = [];
          subject.loadResultFilters('steel').subscribe(
            () => {},
            (error) => emits.push(error)
          );

          expect(errorToastSpyOn.mock.calls.length).toEqual(0);
          expect(emits[0]).toEqual(error);
        });
      });
    });
  });

  describe('Category (Drilldown) Search', () => {
    it('should be configured to support category search', () => {
      const subject = TestBed.inject(DiscoverySearchAdapter);
      expect(subject.filterCategoriesSupported).toBeTruthy();
    });

    describe('loadFilterCategories', () => {
      [
        { key: ProductClassification.manufacturerName, heading: 'Manufacturer' },
        { key: ProductClassification.componentGroup, heading: 'Item Categories' },
      ].forEach((testCase) => {
        it(`should provide the top level category: ${testCase.key}`, () => {
          const subject = TestBed.inject(DiscoverySearchAdapter);

          // Act
          let result: SearchFilterCategory[];
          subject.loadFilterCategories().subscribe((categories) => (result = categories));

          // Assert
          const category = result.find((category) => category.filterKey === testCase.key);
          expect(category.id).toEqual(expect.any(String));
          expect(category.filterKey).toEqual(testCase.key);
          expect(category.filterValue).toBeUndefined();
          expect(category.filterHeading).toEqual(testCase.heading);
          expect(category.hasChildren).toBeTruthy();
          expect(category.expanded).toBeFalsy();
        });
      });
    });

    describe('loadSubCategories', () => {
      it('should load classification values for a top level category that has no category filter value', () => {
        const searchService = TestBed.inject(DiscoverySearchService);
        const classificationSpy = jest
          .spyOn(searchService, 'componentClassifications')
          .mockReturnValue(of({ classifications: { items: [] } } as any));

        const subject = TestBed.inject(DiscoverySearchAdapter);

        // Act
        subject.loadFilterSubCategories(ProductClassification.manufacturerName, null, []).subscribe();

        // Assert
        expect(classificationSpy).toHaveBeenCalledWith(
          ProductClassification.manufacturerName,
          expect.anything(),
          expect.anything()
        );
      });

      it('should load classification values with a default page size of 1000', () => {
        const searchService = TestBed.inject(DiscoverySearchService);
        const classificationSpy = jest
          .spyOn(searchService, 'componentClassifications')
          .mockReturnValue(of({ classifications: { items: [] } } as any));

        const subject = TestBed.inject(DiscoverySearchAdapter);

        // Act
        subject.loadFilterSubCategories(ProductClassification.manufacturerName, null, []).subscribe();

        // Assert
        expect(classificationSpy).toHaveBeenCalledWith(expect.anything(), 1000, expect.anything());
      });

      [
        {
          classification: ProductClassification.manufacturerName,
          expectedClassfication: ProductClassification.componentGroup,
        },
        {
          classification: ProductClassification.componentGroup,
          expectedClassfication: ProductClassification.productClass,
        },
        {
          classification: ProductClassification.productClass,
          expectedClassfication: ProductClassification.productType,
        },
      ].forEach((testCase) => {
        it('should load classification values for the current category that has a category filter value', () => {
          const searchService = TestBed.inject(DiscoverySearchService);
          const classificationSpy = jest
            .spyOn(searchService, 'componentClassifications')
            .mockReturnValue(of({ classifications: { items: [] } } as any));

          const subject = TestBed.inject(DiscoverySearchAdapter);

          // Act
          subject.loadFilterSubCategories(testCase.classification, ['value'], []).subscribe();

          // Assert
          expect(classificationSpy).toHaveBeenCalledWith(
            testCase.expectedClassfication,
            expect.anything(),
            expect.anything()
          );
        });
      });

      it('should filter the classification to be loaded using both the current filter value and all previously selected values', () => {
        const searchService = TestBed.inject(DiscoverySearchService);
        const classificationSpy = jest
          .spyOn(searchService, 'componentClassifications')
          .mockReturnValue(of({ classifications: { items: [] } } as any));

        const subject = TestBed.inject(DiscoverySearchAdapter);
        const previouslySelected = [
          { filterKey: ProductClassification.manufacturerName, filterValue: ['ABB'] },
          { filterKey: ProductClassification.componentGroup, filterValue: ['Hangers'] },
        ] as any;

        // Act
        subject.loadFilterSubCategories(ProductClassification.productClass, ['Clips'], previouslySelected).subscribe();

        // Assert
        expect(classificationSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), {
          filters: [
            { property: ProductClassification.manufacturerName, values: ['ABB'] },
            { property: ProductClassification.componentGroup, values: ['Hangers'] },
            { property: ProductClassification.productClass, values: ['Clips'] },
          ],
        });
      });

      it('should map the loaded classification values into search categories', () => {
        const searchService = TestBed.inject(DiscoverySearchService);
        jest
          .spyOn(searchService, 'componentClassifications')
          .mockReturnValue(
            of({ classifyBy: ProductClassification.manufacturerName, classifications: { items: ['3M', 'ABB'] } } as any)
          );

        const subject = TestBed.inject(DiscoverySearchAdapter);

        // Act
        let result: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(ProductClassification.manufacturerName, null, [])
          .subscribe((categories) => (result = categories));

        // Assert
        expect(result).toEqual(
          expect.arrayContaining([
            {
              id: expect.any(String),
              filterHeading: '3M',
              filterKey: ProductClassification.manufacturerName,
              filterValue: ['3M'],
              hasChildren: true,
            },
            {
              id: expect.any(String),
              filterHeading: 'ABB',
              filterKey: ProductClassification.manufacturerName,
              filterValue: ['ABB'],
              hasChildren: true,
            },
          ])
        );
      });

      it('should mark the mapped classifcation values as not having children when the classification is "productType" ', () => {
        const searchService = TestBed.inject(DiscoverySearchService);
        jest.spyOn(searchService, 'componentClassifications').mockReturnValue(
          of({
            classifyBy: ProductClassification.productType,
            classifications: { items: ['Cable Snap', 'Push-On'] },
          } as any)
        );

        const subject = TestBed.inject(DiscoverySearchAdapter);

        // Act
        let result: SearchFilterCategory[];
        subject
          .loadFilterSubCategories(ProductClassification.productType, null, [])
          .subscribe((categories) => (result = categories));

        // Assert
        expect(result.every((r) => r.hasChildren)).toBeFalsy();
      });
    });
  });
});
