import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EMPTY, of, throwError } from 'rxjs';
import { MockService } from 'ng-mocks';

import { DiscoverySearchService } from '../services/discovery-search.service';
import { DiscoverySearchRectangularAdapter } from './discovery-search-rectangular.adapter';
import { SearchResponse } from '@hcworkspace/shared/content/provider/model';
import {
  DiscoveryItemResponse,
  DiscoveryItem,
  DiscoverySearchFilter,
} from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { PagedSearchParams } from '@hcworkspace/shared/content/unified-search/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

describe('DiscoverySearchRectangularAdapter', () => {
  let searchOptions: DiscoverySearchFilter;
  beforeEach(() => {
    jest.resetAllMocks();
    const discoverySearchServiceStub = MockService(DiscoverySearchService, {
      search(pageNumber: number, pageSize: number, searchOptions: DiscoverySearchFilter) {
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
          values: ['NS'],
        },
        {
          property: 'Shape',
          values: ['Rectangular'],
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
        DiscoverySearchRectangularAdapter,
        { provide: DiscoverySearchService, useFactory: () => discoverySearchServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(DiscoverySearchRectangularAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured to not support category search', () => {
    const subject = TestBed.inject(DiscoverySearchRectangularAdapter) as DiscoverySearchRectangularAdapter;
    expect(subject.filterCategoriesSupported).toBeFalsy();
  });

  it('should be configured to return perform server side paging', () => {
    const subject = TestBed.inject(DiscoverySearchRectangularAdapter) as DiscoverySearchRectangularAdapter;
    expect(subject.paginationMode).toEqual('server');
  });

  describe('Keyword Search', () => {
    it('should be configured to support keyword search', () => {
      const subject = TestBed.inject(DiscoverySearchRectangularAdapter);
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
          ],
        };
        const discoverySearchService = TestBed.inject(DiscoverySearchService);
        jest.spyOn(discoverySearchService, 'search').mockImplementation((pageNumber, pageSize, searchOptions) => {
          if (pageNumber === 1 && pageSize === 100 && searchOptions === searchOptions) {
            return of(searchResponse);
          }
        });
        jest.spyOn(discoveryItemMapper, 'mapToDiscoveryItem').mockImplementation((item, laborUnit) => {
          if (item == searchResponse.items[0] && laborUnit == LaborUnits.TrimbleLabor) {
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
              finish: 'finish-1',
              color: 'color-1',
            };
          }
        });

        const subject = TestBed.inject(DiscoverySearchRectangularAdapter);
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
            finish: 'finish-1',
            color: 'color-1',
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
          ],
        };
        const discoverySearchService = TestBed.inject(DiscoverySearchService);
        jest.spyOn(discoverySearchService, 'search').mockImplementation((pageNumber, pageSize, searchOptions) => {
          if (pageNumber === 1 && pageSize === 100 && searchOptions === searchOptions) {
            return of(searchReponse);
          }
        });
        jest.spyOn(discoveryItemMapper, 'mapToDiscoveryItem').mockImplementation((item, laborUnit) => {
          if (item == searchReponse.items[0] && laborUnit == LaborUnits.TrimbleLabor) {
            return {
              catalogNumber: 'catalog-number-1',
              id: 'component-id-1',
              itemDescription: 'description-1',
              itemType: 'class-1',
              installationType: 'installation-type-1',
              laborHours: 100,
              laborQuantity: 10,
              manufacturerName: 'manufacturer-name-1',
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
        });

        const subject = TestBed.inject(DiscoverySearchRectangularAdapter);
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
            laborHours: 100,
            laborQuantity: 10,
            manufacturerName: 'manufacturer-name-1',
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
        ]);
      });

      describe('Catch Error', () => {
        it('should show error toast when error status code is 400', () => {
          const toastService = TestBed.inject(MepToastService);
          const errorToastSpyOn = jest.spyOn(toastService, 'error');
          const discoverySearchService = TestBed.inject(DiscoverySearchService);
          const error = { status: 400, error: { errors: { '': ['error'] } } };
          jest.spyOn(discoverySearchService, 'search').mockImplementation((pageNumber, pageSize, searchOptions) => {
            if (pageNumber === 1 && pageSize === 100 && searchOptions === searchOptions) {
              return throwError(error);
            }
          });

          const subject = TestBed.inject(DiscoverySearchRectangularAdapter);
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
          jest.spyOn(discoverySearchService, 'search').mockImplementation((pageNumber, pageSize, searchOptions) => {
            if (pageNumber === 1 && pageSize === 100 && searchOptions === searchOptions) {
              return throwError(error);
            }
          });

          const subject = TestBed.inject(DiscoverySearchRectangularAdapter);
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
      const subject = TestBed.inject(DiscoverySearchRectangularAdapter);
      expect(subject.resultsFilteringSupported).toEqual(true);
    });
  });
});
