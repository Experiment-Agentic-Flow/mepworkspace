import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DiscoverySearchAdapter } from '@hcworkspace/shared/estimating/content/topaz/data-access';
import {
  PagedSearchParams,
  PagedSearchResults,
  SearchFilterCategory,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/content/item-library/api';

import {
  ExtendedDiscoveryItem,
  TrimbleContentListItem,
} from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { TrimbleLibrarySearchAdapter } from './trimble-library-search-adapter';
import { DiscoveryItem } from '@hcworkspace/shared/estimating/content/topaz/model';

describe('TrimbleLibrarySearchAdapter', () => {
  let adapter: TrimbleLibrarySearchAdapter;
  let trimbleContentExplorerApi: TrimbleContentExplorerApi;
  let discoverySearchAdapter: DiscoverySearchAdapter;

  beforeEach(() => {
    trimbleContentExplorerApi = MockService(TrimbleContentExplorerApi, {
      updateDiscoveryItemsWithCustomProperties(discoveryItems, laborUnits) {
        return Promise.resolve(
          discoveryItems.map((item) => ({
            ...item,
          }))
        );
      },
    });

    discoverySearchAdapter = MockService(DiscoverySearchAdapter, {
      laborUnits: LaborUnits.TrimbleLabor,
      runPagedSearchQuery: () => of({ totalCount: 0, data: [] }),
    });

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        TrimbleLibrarySearchAdapter,
        { provide: TrimbleContentExplorerApi, useValue: trimbleContentExplorerApi },
        { provide: DiscoverySearchAdapter, useValue: discoverySearchAdapter },
      ],
    });
    adapter = new TrimbleLibrarySearchAdapter(discoverySearchAdapter, trimbleContentExplorerApi);
  });

  it('should create an instance', () => {
    expect(adapter).toBeTruthy();
  });

  it('should have paginationMode set to "server"', () => {
    expect(adapter.paginationMode).toBe('server');
  });

  it('should support filter categories', () => {
    expect(adapter.filterCategoriesSupported).toBe(true);
  });

  it('should support keyword search', () => {
    expect(adapter.keywordSearchSupported).toBe(true);
  });

  it('should support results filtering', () => {
    expect(adapter.resultsFilteringSupported).toBe(true);
  });

  describe('runPagedSearchQuery', () => {
    [null, undefined].forEach((searchResult) => {
      it('should return empty list and totalCount=0 when discoverySearchAdapter search result is null or undefined', fakeAsync(async () => {
        const pagedSearchParams = { pageNumber: 1, pageSize: 10, searchTerm: 'cable' } as PagedSearchParams;

        jest.spyOn(discoverySearchAdapter, 'runPagedSearchQuery').mockReturnValue(of(searchResult));

        const result = [];
        adapter.runPagedSearchQuery(pagedSearchParams).subscribe((results) => {
          result.push(results);
        });
        tick(100);

        await expect(result[0]).toEqual({ totalCount: 0, data: [] });
      }));
    });

    it('should call updateDiscoveryItemsWithCustomProperties from trimbleContentExplorerApi with corect data', fakeAsync(async () => {
      const pagedSearchParams = { pageNumber: 1, pageSize: 10, searchTerm: 'cable' } as PagedSearchParams;

      const discoveryItem: DiscoveryItem = {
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

      jest
        .spyOn(discoverySearchAdapter, 'runPagedSearchQuery')
        .mockReturnValue(of({ totalCount: 1, data: [discoveryItem] } as PagedSearchResults));

      const explorerSpy = jest.spyOn(trimbleContentExplorerApi, 'updateDiscoveryItemsWithCustomProperties');

      const result = [];
      adapter.runPagedSearchQuery(pagedSearchParams).subscribe((results) => {
        result.push(results);
      });
      tick(100);

      await expect(explorerSpy).toHaveBeenCalledWith([discoveryItem], LaborUnits.TrimbleLabor);
    }));

    it('should catch error from updateDiscoveryItemsWithCustomProperties', fakeAsync(async () => {
      const pagedSearchParams = { pageNumber: 1, pageSize: 10, searchTerm: 'cable' } as PagedSearchParams;

      const discoveryItem: DiscoveryItem = {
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

      jest
        .spyOn(discoverySearchAdapter, 'runPagedSearchQuery')
        .mockReturnValue(of({ totalCount: 1, data: [discoveryItem] } as PagedSearchResults));

      jest.spyOn(trimbleContentExplorerApi, 'updateDiscoveryItemsWithCustomProperties').mockRejectedValue(new Error());

      adapter.runPagedSearchQuery(pagedSearchParams).subscribe({
        error: (error) => {
          expect(error.message).toBe('Error updating discovery items with custom properties');
        },
      });
    }));
  });

  describe('loadResultFilters', () => {
    it('should call loadResultFilters from discoverySearchAdapter', () => {
      const searchText = 'test';
      const categoryFilters = [{ filterKey: 'class', filterValue: ['product-class'] } as SearchFilterCategory];

      const loadResultFiltersSpy = jest.spyOn(discoverySearchAdapter, 'loadResultFilters');

      adapter.loadResultFilters(searchText, categoryFilters);

      expect(loadResultFiltersSpy).toHaveBeenCalledWith(searchText, categoryFilters);
    });
  });

  describe('loadFilterCategories', () => {
    it('should call loadFilterCategories from discoverySearchAdapter', () => {
      const loadFilterCategoriesSpy = jest.spyOn(discoverySearchAdapter, 'loadFilterCategories');

      adapter.loadFilterCategories();

      expect(loadFilterCategoriesSpy).toHaveBeenCalled();
    });
  });

  describe('loadFilterSubCategories', () => {
    it('should call loadFilterSubCategories from discoverySearchAdapter', () => {
      const categoryKey = 'category';
      const categoryValue = 'value';
      const parentCategories = [{ filterKey: 'class', filterValue: ['product-class'] } as SearchFilterCategory];

      const loadFilterSubCategoriesSpy = jest.spyOn(discoverySearchAdapter, 'loadFilterSubCategories');

      adapter.loadFilterSubCategories(categoryKey, categoryValue, parentCategories);

      expect(loadFilterSubCategoriesSpy).toHaveBeenCalledWith(categoryKey, categoryValue, parentCategories);
    });
  });
});
