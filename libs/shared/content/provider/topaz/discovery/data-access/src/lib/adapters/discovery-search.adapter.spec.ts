import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EMPTY, of, throwError } from 'rxjs';
import { MockService } from 'ng-mocks';

import { DiscoveryDataAccessConfig } from '../config/discovery-data-access.config';
import { DiscoverySearchService } from '../services/discovery-search.service';
import { DiscoverySearchAdapter } from './discovery-search.adapter';
import { SearchResponse } from '@hcworkspace/shared/content/provider/model';
import {
  DiscoveryItemResponse,
  DiscoveryItem,
  DiscoverySearchFilter,
  DiscoveryResultFilterResponse,
} from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { PagedSearchParams, ResultFilterCategory } from '@hcworkspace/shared/content-search/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';

describe('DiscoverySearchAdapter', () => {
  let searchOptions: DiscoverySearchFilter;
  beforeEach(() => {
    const config: DiscoveryDataAccessConfig = <any>{ topazURI: 'testTopaz' };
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
      filters: [
        {
          property: 'ContinentCode',
          values: ['NA'],
        },
        {
          property: 'TradeDisciplines',
          values: ['electrical'],
        },
      ],
      search: {
        mode: 'end',
        text: 'steel',
      },
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DiscoverySearchAdapter,
        { provide: DiscoveryDataAccessConfig, useFactory: () => config },
        { provide: DiscoverySearchService, useFactory: () => discoverySearchServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(DiscoverySearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured to not support category search', () => {
    const subject = TestBed.inject(DiscoverySearchAdapter) as DiscoverySearchAdapter;
    expect(subject.filterCategoriesSupported).toBeFalsy();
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
        spyOn(discoverySearchService, 'search').withArgs(1, 100, searchOptions).and.returnValue(of(searchResponse));
        spyOn(discoveryItemMapper, 'mapToDiscoveryItem').withArgs(searchResponse.items[0], false).and.returnValue({
          catalogNumber: 'catalog-number-1',
          id: 'component-id-1',
          itemDescription: 'description-1',
          itemType: 'class-1',
          laborHours: 1000,
          laborQuantity: 0,
          manufacturerName: 'manufacturer-name-1',
          measureType: 'measure-type-1',
          size: 'component-name-1',
          priceLaborUnit: 100,
          priceQuantity: 0,
          unitPrice: 1000,
          modelSources: [],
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
            laborHours: 1000,
            laborQuantity: 0,
            manufacturerName: 'manufacturer-name-1',
            measureType: 'measure-type-1',
            size: 'component-name-1',
            priceLaborUnit: 100,
            priceQuantity: 0,
            unitPrice: 1000,
            modelSources: [],
          },
        ]);
      });

      it('should search with some keyword return paged results without price labor unit enabled', () => {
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
        spyOn(discoverySearchService, 'search').withArgs(1, 100, searchOptions).and.returnValue(of(searchReponse));
        spyOn(discoveryItemMapper, 'mapToDiscoveryItem').withArgs(searchReponse.items[0], true).and.returnValue({
          catalogNumber: 'catalog-number-1',
          id: 'component-id-1',
          itemDescription: 'description-1',
          itemType: 'class-1',
          laborHours: 100,
          laborQuantity: 10,
          manufacturerName: 'manufacturer-name-1',
          measureType: 'measure-type-1',
          size: 'No Size',
          priceLaborUnit: 0,
          priceQuantity: 100,
          unitPrice: 1000,
          modelSources: [],
        });

        const subject = TestBed.inject(DiscoverySearchAdapter);
        subject.isSplitPriceLaborEnabled = true;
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
            laborHours: 100,
            laborQuantity: 10,
            manufacturerName: 'manufacturer-name-1',
            measureType: 'measure-type-1',
            size: 'No Size',
            priceLaborUnit: 0,
            priceQuantity: 100,
            unitPrice: 1000,
            modelSources: [],
          },
        ]);
      });

      it('should search with some keyword and result filters return paged results', () => {
        const resultFilters = [
          { filterKey: 'manufacturerName', filterItems: ['manufacturer1', 'manufacturer2'] },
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
          ],
        };
        spyOn(discoverySearchService, 'search').withArgs(1, 100, searchOptions).and.returnValue(of(searchReponse));
        spyOn(discoveryItemMapper, 'mapToDiscoveryItem').withArgs(searchReponse.items[0], true).and.returnValue({
          catalogNumber: 'catalog-number-1',
          id: 'component-id-1',
          itemDescription: 'description-1',
          itemType: 'class-1',
          laborHours: 100,
          laborQuantity: 10,
          manufacturerName: 'manufacturer-name-1',
          measureType: 'measure-type-1',
          size: 'No Size',
          priceLaborUnit: 0,
          priceQuantity: 100,
          unitPrice: 1000,
          modelSources: [],
        });

        const subject = TestBed.inject(DiscoverySearchAdapter);
        subject.isSplitPriceLaborEnabled = true;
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
        expect(emits[0].data).toEqual(<DiscoveryItem[]>[
          {
            catalogNumber: 'catalog-number-1',
            id: 'component-id-1',
            itemDescription: 'description-1',
            itemType: 'class-1',
            laborHours: 100,
            laborQuantity: 10,
            manufacturerName: 'manufacturer-name-1',
            measureType: 'measure-type-1',
            size: 'No Size',
            priceLaborUnit: 0,
            priceQuantity: 100,
            unitPrice: 1000,
            modelSources: [],
          },
        ]);
      });

      describe('Catch Error', () => {
        it('should show error toast when error status code is 400', () => {
          const toastService = TestBed.inject(MepToastService);
          const errorToastSpyOn = spyOn(toastService, 'error');
          const discoverySearchService = TestBed.inject(DiscoverySearchService);
          const error = { status: 400, error: { errors: { '': ['error'] } } };
          spyOn(discoverySearchService, 'search').withArgs(1, 100, searchOptions).and.returnValue(throwError(error));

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

          expect(errorToastSpyOn.calls.all()[0].args[0]).toEqual('error');
          expect(emits[0]).toEqual(error);
        });

        it('should not show error toast when error status code is not 400', () => {
          const toastService = TestBed.inject(MepToastService);
          const errorToastSpyOn = spyOn(toastService, 'error');
          const discoverySearchService = TestBed.inject(DiscoverySearchService);
          const error = { status: 500 };
          spyOn(discoverySearchService, 'search').withArgs(1, 100, searchOptions).and.returnValue(throwError(error));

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

          expect(errorToastSpyOn.calls.count()).toEqual(0);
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
        subject.resultFilterFields = [{ fieldKey: 'manufacturerName', fieldDescription: 'Manufacturer' }];
        const searchOptions = {
          filters: [
            {
              property: 'ContinentCode',
              values: ['NA'],
            },
            {
              property: 'TradeDisciplines',
              values: ['electrical'],
            },
          ],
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
          ],
        } as DiscoveryResultFilterResponse;
        const discoverySearchService = TestBed.inject(DiscoverySearchService);
        spyOn(discoverySearchService, 'getResultFilters')
          .withArgs(['manufacturerName'], searchOptions)
          .and.returnValue(of(resultFilterResponse));

        const emits = [];
        subject.loadResultFilters('steel').subscribe((result) => emits.push(result));

        expect(emits[0]).toEqual([
          {
            filterKey: 'manufacturerName',
            filterTitle: 'Manufacturer',
            filterItems: ['manufacturer1', 'manufacturer2'],
          },
        ] as Array<ResultFilterCategory>);
      });

      it('should handle the size returned result filter items', () => {
        const subject = TestBed.inject(DiscoverySearchAdapter);
        subject.resultFilterFields = [{ fieldKey: 'componentName', fieldDescription: 'Size' }];
        const searchOptions = {
          filters: [
            {
              property: 'ContinentCode',
              values: ['NA'],
            },
            {
              property: 'TradeDisciplines',
              values: ['electrical'],
            },
          ],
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
        spyOn(discoverySearchService, 'getResultFilters')
          .withArgs(['componentName'], searchOptions)
          .and.returnValue(of(resultFilterResponse));
        spyOn(discoveryItemMapper, 'componentSize')
          .withArgs({ componentName: 'size-1' } as DiscoveryItemResponse)
          .and.returnValue('size-1')
          .withArgs({ componentName: 'NULL' } as DiscoveryItemResponse)
          .and.returnValue('No Size');

        const emits = [];
        subject.loadResultFilters('steel').subscribe((result) => emits.push(result));

        expect(emits[0]).toEqual([
          { filterKey: 'componentName', filterTitle: 'Size', filterItems: ['No Size', 'size-1'] },
        ] as Array<ResultFilterCategory>);
      });

      it('should sort returned result filter items result filters', () => {
        const subject = TestBed.inject(DiscoverySearchAdapter);
        subject.resultFilterFields = [{ fieldKey: 'manufacturerName', fieldDescription: 'Manufacturer' }];
        const searchOptions = {
          filters: [
            {
              property: 'ContinentCode',
              values: ['NA'],
            },
            {
              property: 'TradeDisciplines',
              values: ['electrical'],
            },
          ],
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
          ],
        } as DiscoveryResultFilterResponse;
        const discoverySearchService = TestBed.inject(DiscoverySearchService);
        spyOn(discoverySearchService, 'getResultFilters')
          .withArgs(['manufacturerName'], searchOptions)
          .and.returnValue(of(resultFilterResponse));

        const emits = [];
        subject.loadResultFilters('steel').subscribe((result) => emits.push(result));

        expect(emits[0]).toEqual([
          {
            filterKey: 'manufacturerName',
            filterTitle: 'Manufacturer',
            filterItems: ['manufacturer1', 'manufacturer2'],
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

      describe('Catch Error', () => {
        it('should show error toast when error status code is 400', () => {
          const toastService = TestBed.inject(MepToastService);
          const errorToastSpyOn = spyOn(toastService, 'error');
          const error = { status: 400, error: { errors: { '': ['error'] } } };
          const subject = TestBed.inject(DiscoverySearchAdapter);
          subject.resultFilterFields = [{ fieldKey: 'manufacturerName', fieldDescription: 'Manufacturer' }];
          const searchOptions = {
            filters: [
              {
                property: 'ContinentCode',
                values: ['NA'],
              },
              {
                property: 'TradeDisciplines',
                values: ['electrical'],
              },
            ],
            search: {
              mode: 'end',
              text: 'steel',
            },
          } as DiscoverySearchFilter;
          const discoverySearchService = TestBed.inject(DiscoverySearchService);
          spyOn(discoverySearchService, 'getResultFilters')
            .withArgs(['manufacturerName'], searchOptions)
            .and.returnValue(throwError(error));

          const emits = [];
          subject.loadResultFilters('steel').subscribe(
            () => {},
            (error) => emits.push(error)
          );

          expect(errorToastSpyOn.calls.all()[0].args[0]).toEqual('error');
          expect(emits[0]).toEqual(error);
        });

        it('should not show error toast when error status code is not 400', () => {
          const toastService = TestBed.inject(MepToastService);
          const errorToastSpyOn = spyOn(toastService, 'error');
          const error = { status: 500 };
          const subject = TestBed.inject(DiscoverySearchAdapter);
          subject.resultFilterFields = [{ fieldKey: 'manufacturerName', fieldDescription: 'Manufacturer' }];
          const searchOptions = {
            filters: [
              {
                property: 'ContinentCode',
                values: ['NA'],
              },
              {
                property: 'TradeDisciplines',
                values: ['electrical'],
              },
            ],
            search: {
              mode: 'end',
              text: 'steel',
            },
          } as DiscoverySearchFilter;
          const discoverySearchService = TestBed.inject(DiscoverySearchService);
          spyOn(discoverySearchService, 'getResultFilters')
            .withArgs(['manufacturerName'], searchOptions)
            .and.returnValue(throwError(error));

          const emits = [];
          subject.loadResultFilters('steel').subscribe(
            () => {},
            (error) => emits.push(error)
          );

          expect(errorToastSpyOn.calls.count()).toEqual(0);
          expect(emits[0]).toEqual(error);
        });
      });
    });
  });
});
