import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DiscoverySearchAdapter } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import {
  PagedSearchParams,
  PagedSearchResults,
  SearchFilterCategory,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';

import { TrimbleContentExplorerHelperService } from '@hcworkspace/shared/estimating/item-library/util';
import {
  ExtendedDiscoveryItem,
  TrimbleContentListItem,
} from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { TrimbleLibrarySearchAdapter } from './trimble-library-search-adapter';

describe('TrimbleLibrarySearchAdapter', () => {
  let adapter: TrimbleLibrarySearchAdapter;
  let trimbleContentExplorerApi: TrimbleContentExplorerApi;
  let discoverySearchAdapter: DiscoverySearchAdapter;
  let trimbleContentExplorerHelperService: TrimbleContentExplorerHelperService;

  beforeEach(() => {
    trimbleContentExplorerApi = MockService(TrimbleContentExplorerApi, { getExtendedData: () => of([]) });
    trimbleContentExplorerApi.extendedData$ = new BehaviorSubject<TrimbleContentListItem[]>([]);
    trimbleContentExplorerHelperService = MockService(TrimbleContentExplorerHelperService, {
      calculateCustomProperties: () => {
        return {} as ExtendedDiscoveryItem;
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
        { provide: TrimbleContentExplorerHelperService, useValue: trimbleContentExplorerHelperService },
      ],
    });
    adapter = new TrimbleLibrarySearchAdapter(
      trimbleContentExplorerApi,
      discoverySearchAdapter,
      trimbleContentExplorerHelperService
    );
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
        (trimbleContentExplorerApi.extendedData$ as BehaviorSubject<TrimbleContentListItem[]>).next([]);

        const result = [];
        adapter.runPagedSearchQuery(pagedSearchParams).subscribe((results) => {
          result.push(results);
        });
        tick(100);

        await expect(result[0]).toEqual({ totalCount: 0, data: [] });
      }));
    });

    it('should return input list with same items and properties when no custom data was found', fakeAsync(async () => {
      const topazItem = {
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
      const expectedItem = {
        ...topazItem,
        laborHours: 1000,
      };
      const pagedSearchParams = { pageNumber: 1, pageSize: 10, searchTerm: 'cable' } as PagedSearchParams;

      jest
        .spyOn(discoverySearchAdapter, 'runPagedSearchQuery')
        .mockReturnValue(of({ totalCount: 1, data: [topazItem] } as PagedSearchResults));
      jest
        .spyOn(trimbleContentExplorerHelperService, 'calculateCustomProperties')
        .mockReturnValue({ netPrice: 1000, customLabor: 1000 } as ExtendedDiscoveryItem);

      (trimbleContentExplorerApi.extendedData$ as BehaviorSubject<TrimbleContentListItem[]>).next([
        { sourceIdentifier: 'component-id-1-no', itemProps: { netPrice: 900 } } as TrimbleContentListItem,
      ]);

      const result = [];
      adapter.runPagedSearchQuery(pagedSearchParams).subscribe((results) => {
        result.push(results);
      });
      tick(100);

      await expect(result[0].totalCount).toEqual(1);
      await expect(result[0].data[0]).toEqual(expectedItem);
    }));

    [{ itemProps: { netPrice: 900 } }, { itemProps: { discountMultiplier: 2, netPrice: 2000 } }].forEach(
      (customProperties) => {
        it(`should return topaz item with custom price: unitPrice=${customProperties.itemProps.netPrice}`, fakeAsync(async () => {
          const topazItem = {
            catalogNumber: 'catalog-number-1',
            id: 'component-id-1',
            itemDescription: 'description-1',
            itemType: 'class-1',
            installationType: 'installation-type-1',
            laborHours: 100,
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
          const pagedSearchParams = { pageNumber: 1, pageSize: 10, searchTerm: 'cable' } as PagedSearchParams;
          jest
            .spyOn(trimbleContentExplorerHelperService, 'calculateCustomProperties')
            .mockReturnValue(customProperties.itemProps as ExtendedDiscoveryItem);
          jest
            .spyOn(discoverySearchAdapter, 'runPagedSearchQuery')
            .mockReturnValue(of({ totalCount: 1, data: [topazItem] } as PagedSearchResults));

          const extendedData = {
            sourceIdentifier: 'component-id-1',
          } as TrimbleContentListItem;
          (trimbleContentExplorerApi.extendedData$ as BehaviorSubject<TrimbleContentListItem[]>).next([extendedData]);

          const result = [];
          adapter.runPagedSearchQuery(pagedSearchParams).subscribe((results) => {
            result.push(results);
          });
          tick(100);

          await expect(result[0].totalCount).toEqual(1);
          await expect(result[0].data[0].unitPrice).toEqual(customProperties.itemProps.netPrice);
        }));
      }
    );

    it('should return item with updated laborHours from custom data when labor units from discoverySearch is TrimbleLabor', fakeAsync(async () => {
      const topazItem = {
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
      const expectedLabor = 15;
      const pagedSearchParams = { pageNumber: 1, pageSize: 10, searchTerm: 'cable' } as PagedSearchParams;
      discoverySearchAdapter = MockService(DiscoverySearchAdapter, { laborUnits: LaborUnits.TrimbleLabor });
      adapter = new TrimbleLibrarySearchAdapter(
        trimbleContentExplorerApi,
        discoverySearchAdapter,
        trimbleContentExplorerHelperService
      );
      jest
        .spyOn(trimbleContentExplorerHelperService, 'calculateCustomProperties')
        .mockReturnValue({ netPrice: 900, customLabor: expectedLabor } as ExtendedDiscoveryItem);
      jest
        .spyOn(discoverySearchAdapter, 'runPagedSearchQuery')
        .mockReturnValue(of({ totalCount: 1, data: [topazItem] } as PagedSearchResults));

      (trimbleContentExplorerApi.extendedData$ as BehaviorSubject<TrimbleContentListItem[]>).next([
        { sourceIdentifier: 'component-id-1' } as TrimbleContentListItem,
      ]);

      const result = [];
      adapter.runPagedSearchQuery(pagedSearchParams).subscribe((results) => {
        result.push(results);
      });
      tick(100);

      await expect(result[0].totalCount).toEqual(1);
      await expect(result[0].data[0].laborHours).toEqual(expectedLabor);
    }));

    [
      LaborUnits.Labor2,
      LaborUnits.Labor3,
      LaborUnits.MCAALabor,
      LaborUnits.NECANormal,
      LaborUnits.NECADifficult,
      LaborUnits.NECAVeryDifficult,
      LaborUnits.UKLabour,
    ].forEach((laborUnit) => {
      it('should return laborHours from topaz item when labor units is not TrimbleLabor and item has customLabor property', fakeAsync(async () => {
        const topazItem = {
          catalogNumber: 'catalog-number-1',
          id: 'component-id-1',
          itemDescription: 'description-1',
          itemType: 'class-1',
          installationType: 'installation-type-1',
          laborHours: 123,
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
        const pagedSearchParams = { pageNumber: 1, pageSize: 10, searchTerm: 'cable' } as PagedSearchParams;
        discoverySearchAdapter = MockService(DiscoverySearchAdapter, { laborUnits: laborUnit });
        adapter = new TrimbleLibrarySearchAdapter(
          trimbleContentExplorerApi,
          discoverySearchAdapter,
          trimbleContentExplorerHelperService
        );

        jest
          .spyOn(trimbleContentExplorerHelperService, 'calculateCustomProperties')
          .mockReturnValue({ netPrice: 900, customLabor: 15, laborHours: 123 } as ExtendedDiscoveryItem);
        jest
          .spyOn(discoverySearchAdapter, 'runPagedSearchQuery')
          .mockReturnValue(of({ totalCount: 1, data: [topazItem] } as PagedSearchResults));

        (trimbleContentExplorerApi.extendedData$ as BehaviorSubject<TrimbleContentListItem[]>).next([
          { sourceIdentifier: 'component-id-1' } as TrimbleContentListItem,
        ]);

        const result = [];
        adapter.runPagedSearchQuery(pagedSearchParams).subscribe((results) => {
          result.push(results);
        });
        tick(100);

        await expect(result[0].totalCount).toEqual(1);
        await expect(result[0].data[0].laborHours).toEqual(123);
      }));
    });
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
