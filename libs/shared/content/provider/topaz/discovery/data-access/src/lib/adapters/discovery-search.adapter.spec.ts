import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { BehaviorSubject, EMPTY, of, throwError } from 'rxjs';
import { MockService } from 'ng-mocks';

import { DiscoveryDataAccessConfig } from '../config/discovery-data-access.config';
import { DiscoverySearchService } from '../services/discovery-search.service';
import { DiscoverySearchAdapter } from './discovery-search.adapter';
import { StateService } from '../application-services/state.service';
import { SearchResponse } from '@hcworkspace/shared/content/provider/model';
import { DiscoveryItemResponse } from '../models/discovery-responses.model';
import { PagedSearchParams } from '@hcworkspace/shared/content-search/data-access';
import { DiscoveryItem } from '../models/discovery-item.model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';

describe('DiscoverySearchAdapter', () => {
  let isSplitPriceLaborEnabledSubject: BehaviorSubject<boolean>;

  beforeEach(() => {
    isSplitPriceLaborEnabledSubject = new BehaviorSubject(false);
    const config: DiscoveryDataAccessConfig = <any>{ topazURI: 'testTopaz' };
    const discoverySearchServiceStub = MockService(DiscoverySearchService, {
      search(pageNumber: number, pageSize: number, searchWord: string) {
        return EMPTY;
      },
    });
    const stateServiceStub = MockService(StateService, {
      isSplitPriceLaborEnabled$: isSplitPriceLaborEnabledSubject.asObservable(),
    });
    const toastServiceStub = MockService(MepToastService, {
      error() {},
    });

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DiscoverySearchAdapter,
        { provide: DiscoveryDataAccessConfig, useFactory: () => config },
        { provide: DiscoverySearchService, useFactory: () => discoverySearchServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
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
      describe('Split price labor is not enabled', () => {
        it('should search with some keyword return paged results and adjust price labor based on price labor unit', () => {
          const searchReponse = <SearchResponse<DiscoveryItemResponse>>{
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
              {
                componentId: 'component-id-2',
                componentName: 'component-name-2',
                references: {
                  catalogNumber: 'catalog-number-2',
                },
                attributes: {
                  measureType: 'measure-type-2',
                },
                product: {
                  class: 'class-2',
                  description: 'description-2',
                  manufacturerName: 'manufacturer-name-2',
                },
                contributors: [
                  {
                    provider: 'traser',
                    data: {
                      column3Price: 100,
                      uomQuantity: 10,
                    },
                  },
                  {
                    provider: 'accubid',
                    data: {
                      accubidLabor: 1000,
                      uomQuantity: 200,
                    },
                  },
                ],
              },
            ],
          };
          const discoverySearchService = TestBed.inject(DiscoverySearchService);
          spyOn(discoverySearchService, 'search').withArgs(1, 100, 'steel').and.returnValue(of(searchReponse));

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
            },
            {
              catalogNumber: 'catalog-number-2',
              id: 'component-id-2',
              itemDescription: 'description-2',
              itemType: 'class-2',
              laborHours: 1000,
              laborQuantity: 0,
              manufacturerName: 'manufacturer-name-2',
              measureType: 'measure-type-2',
              size: 'component-name-2',
              priceLaborUnit: 200,
              priceQuantity: 0,
              unitPrice: 2000,
            },
          ]);
        });

        it('should handle search results if result traser is not available', () => {
          const searchReponse = <SearchResponse<DiscoveryItemResponse>>{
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
          spyOn(discoverySearchService, 'search').withArgs(1, 100, 'steel').and.returnValue(of(searchReponse));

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
              laborHours: 100,
              laborQuantity: 0,
              manufacturerName: 'manufacturer-name-1',
              measureType: 'measure-type-1',
              size: 'component-name-1',
              priceLaborUnit: 10,
              priceQuantity: 0,
              unitPrice: 0,
            },
          ]);
        });

        it('should handle search results if result accubid is not available', () => {
          const searchReponse = <SearchResponse<DiscoveryItemResponse>>{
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
                ],
              },
            ],
          };
          const discoverySearchService = TestBed.inject(DiscoverySearchService);
          spyOn(discoverySearchService, 'search').withArgs(1, 100, 'steel').and.returnValue(of(searchReponse));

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
              laborHours: 0,
              laborQuantity: 0,
              manufacturerName: 'manufacturer-name-1',
              measureType: 'measure-type-1',
              size: 'component-name-1',
              priceLaborUnit: 100,
              priceQuantity: 0,
              unitPrice: 1000,
            },
          ]);
        });
      });

      describe('Split price labor is enabled', () => {
        it('should search with some keyword return paged results', () => {
          isSplitPriceLaborEnabledSubject.next(true);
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
          spyOn(discoverySearchService, 'search').withArgs(1, 100, 'steel').and.returnValue(of(searchReponse));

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
              laborHours: 100,
              laborQuantity: 10,
              manufacturerName: 'manufacturer-name-1',
              measureType: 'measure-type-1',
              size: 'No Size',
              priceLaborUnit: 0,
              priceQuantity: 100,
              unitPrice: 1000,
            },
          ]);
        });
      });

      describe('Catch Error', () => {
        it('should show error toast when error status code is 400', () => {
          const toastService = TestBed.inject(MepToastService);
          const errorToastSpyOn = spyOn(toastService, 'error');
          const discoverySearchService = TestBed.inject(DiscoverySearchService);
          const error = { status: 400, error: { errors: { '': ['error'] } } };
          spyOn(discoverySearchService, 'search').withArgs(1, 100, 'steel').and.returnValue(throwError(error));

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
          spyOn(discoverySearchService, 'search').withArgs(1, 100, 'steel').and.returnValue(throwError(error));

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
});
