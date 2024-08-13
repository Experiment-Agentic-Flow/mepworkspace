import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DiscoverySearchAdapter } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import {
  PagedSearchParams,
  PagedSearchResults,
  SearchFilterCategory,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { TrimbleContentListItem } from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { TrimbleLibrarySearchAdapter } from './trimble-library-search-adapter';

describe('TrimbleLibrarySearchAdapter', () => {
  let adapter: TrimbleLibrarySearchAdapter;
  let trimbleContentExplorerApi: TrimbleContentExplorerApi;
  let discoverySearchAdapter: DiscoverySearchAdapter;

  beforeEach(() => {
    trimbleContentExplorerApi = MockService(TrimbleContentExplorerApi, { getExtendedData: () => of([]) });
    trimbleContentExplorerApi.extendedData$ = new BehaviorSubject<TrimbleContentListItem[]>([]);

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
    adapter = new TrimbleLibrarySearchAdapter(trimbleContentExplorerApi, discoverySearchAdapter);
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
      const pagedSearchParams = { pageNumber: 1, pageSize: 10, searchTerm: 'cable' } as PagedSearchParams;

      jest
        .spyOn(discoverySearchAdapter, 'runPagedSearchQuery')
        .mockReturnValue(of({ totalCount: 1, data: [topazItem] } as PagedSearchResults));

      (trimbleContentExplorerApi.extendedData$ as BehaviorSubject<TrimbleContentListItem[]>).next([
        { sourceIdentifier: 'component-id-1-no', itemProps: { netPrice: 900 } } as TrimbleContentListItem,
      ]);

      const result = [];
      adapter.runPagedSearchQuery(pagedSearchParams).subscribe((results) => {
        result.push(results);
      });
      tick(100);

      await expect(result[0].totalCount).toEqual(1);
      await expect(result[0].data[0]).toEqual(topazItem);
    }));

    it('should return item with updated unitPrice when custom data was found', fakeAsync(async () => {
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
        unitPrice: 900,
        modelSources: [],
        laborValues: {},
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
      };
      const pagedSearchParams = { pageNumber: 1, pageSize: 10, searchTerm: 'cable' } as PagedSearchParams;

      jest
        .spyOn(discoverySearchAdapter, 'runPagedSearchQuery')
        .mockReturnValue(of({ totalCount: 1, data: [topazItem] } as PagedSearchResults));

      (trimbleContentExplorerApi.extendedData$ as BehaviorSubject<TrimbleContentListItem[]>).next([
        { sourceIdentifier: 'component-id-1', itemProps: { netPrice: 900 } } as TrimbleContentListItem,
      ]);

      const result = [];
      adapter.runPagedSearchQuery(pagedSearchParams).subscribe((results) => {
        result.push(results);
      });
      tick(100);

      await expect(result[0].totalCount).toEqual(1);
      await expect(result[0].data[0]).toEqual(expectedItem);
    }));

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
      const expectedItem = {
        catalogNumber: 'catalog-number-1',
        id: 'component-id-1',
        itemDescription: 'description-1',
        itemType: 'class-1',
        installationType: 'installation-type-1',
        laborHours: 15,
        laborQuantity: 0,
        manufacturerName: 'manufacturer-name-1',
        measureType: 'measure-type-1',
        size: 'component-name-1',
        priceQuantity: 0,
        unitPrice: 900,
        modelSources: [],
        laborValues: {},
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
      };
      const pagedSearchParams = { pageNumber: 1, pageSize: 10, searchTerm: 'cable' } as PagedSearchParams;

      jest
        .spyOn(discoverySearchAdapter, 'runPagedSearchQuery')
        .mockReturnValue(of({ totalCount: 1, data: [topazItem] } as PagedSearchResults));

      (trimbleContentExplorerApi.extendedData$ as BehaviorSubject<TrimbleContentListItem[]>).next([
        { sourceIdentifier: 'component-id-1', itemProps: { netPrice: 900, customLabor: 15 } } as TrimbleContentListItem,
      ]);

      const result = [];
      adapter.runPagedSearchQuery(pagedSearchParams).subscribe((results) => {
        result.push(results);
      });
      tick(100);

      await expect(result[0].totalCount).toEqual(1);
      await expect(result[0].data[0]).toEqual(expectedItem);
    }));

    ['123', '0'].forEach((laborHours) => {
      it('should return laborHours as number from topaz item when labor units is TrimbleLabor and item has no customLabor (in custom properties)', fakeAsync(async () => {
        const topazItem = {
          catalogNumber: 'catalog-number-1',
          id: 'component-id-1',
          itemDescription: 'description-1',
          itemType: 'class-1',
          installationType: 'installation-type-1',
          laborHours: laborHours,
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
          catalogNumber: 'catalog-number-1',
          id: 'component-id-1',
          itemDescription: 'description-1',
          itemType: 'class-1',
          installationType: 'installation-type-1',
          laborHours: Number(laborHours),
          laborQuantity: 0,
          manufacturerName: 'manufacturer-name-1',
          measureType: 'measure-type-1',
          size: 'component-name-1',
          priceQuantity: 0,
          unitPrice: 900,
          modelSources: [],
          laborValues: {},
          material: 'material-1',
          color: 'color-1',
          finish: 'finish-1',
        };
        const pagedSearchParams = { pageNumber: 1, pageSize: 10, searchTerm: 'cable' } as PagedSearchParams;

        jest
          .spyOn(discoverySearchAdapter, 'runPagedSearchQuery')
          .mockReturnValue(of({ totalCount: 1, data: [topazItem] } as PagedSearchResults));

        (trimbleContentExplorerApi.extendedData$ as BehaviorSubject<TrimbleContentListItem[]>).next([
          { sourceIdentifier: 'component-id-1', itemProps: { netPrice: 900 } } as TrimbleContentListItem,
        ]);

        const result = [];
        adapter.runPagedSearchQuery(pagedSearchParams).subscribe((results) => {
          result.push(results);
        });
        tick(100);

        await expect(result[0].totalCount).toEqual(1);
        await expect(result[0].data[0]).toEqual(expectedItem);
      }));
    });

    [null, undefined].forEach((laborHours) => {
      it('should return laborHours from topaz item as string when labor units is TrimbleLabor and item has no customLabor(in custom properties) and topaz labor cannot be converted to number', fakeAsync(async () => {
        const topazItem = {
          catalogNumber: 'catalog-number-1',
          id: 'component-id-1',
          itemDescription: 'description-1',
          itemType: 'class-1',
          installationType: 'installation-type-1',
          laborHours: laborHours,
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
          catalogNumber: 'catalog-number-1',
          id: 'component-id-1',
          itemDescription: 'description-1',
          itemType: 'class-1',
          installationType: 'installation-type-1',
          laborHours: laborHours,
          laborQuantity: 0,
          manufacturerName: 'manufacturer-name-1',
          measureType: 'measure-type-1',
          size: 'component-name-1',
          priceQuantity: 0,
          unitPrice: 900,
          modelSources: [],
          laborValues: {},
          material: 'material-1',
          color: 'color-1',
          finish: 'finish-1',
        };
        const pagedSearchParams = { pageNumber: 1, pageSize: 10, searchTerm: 'cable' } as PagedSearchParams;

        jest
          .spyOn(discoverySearchAdapter, 'runPagedSearchQuery')
          .mockReturnValue(of({ totalCount: 1, data: [topazItem] } as PagedSearchResults));

        (trimbleContentExplorerApi.extendedData$ as BehaviorSubject<TrimbleContentListItem[]>).next([
          { sourceIdentifier: 'component-id-1', itemProps: { netPrice: 900 } } as TrimbleContentListItem,
        ]);

        const result = [];
        adapter.runPagedSearchQuery(pagedSearchParams).subscribe((results) => {
          result.push(results);
        });
        tick(100);

        await expect(result[0].totalCount).toEqual(1);
        await expect(result[0].data[0]).toEqual(expectedItem);
      }));
    });

    [
      LaborUnits.Labor2,
      LaborUnits.Labor3,
      LaborUnits.MCAALabor,
      LaborUnits.NECANormal,
      LaborUnits.NECADifficult,
      LaborUnits.NECAVeryDifficult,
      LaborUnits.UKLabour,
    ].forEach((laborUnit) => {
      it('should return item with updated laborHours from discoveryItemMapper when labor units is not TrimbleLabor', fakeAsync(async () => {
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
          laborValues: { NECANormal: 200 },
          material: 'material-1',
          color: 'color-1',
          finish: 'finish-1',
        };
        const pagedSearchParams = { pageNumber: 1, pageSize: 10, searchTerm: 'cable' } as PagedSearchParams;

        discoverySearchAdapter = MockService(DiscoverySearchAdapter, {
          laborUnits: laborUnit,
        });
        adapter = new TrimbleLibrarySearchAdapter(trimbleContentExplorerApi, discoverySearchAdapter);

        const laborHoursFromLaborValueSpy = jest.spyOn(discoveryItemMapper, 'laborHoursFromLaborValue');
        jest
          .spyOn(discoverySearchAdapter, 'runPagedSearchQuery')
          .mockReturnValue(of({ totalCount: 1, data: [topazItem] } as PagedSearchResults));

        (trimbleContentExplorerApi.extendedData$ as BehaviorSubject<TrimbleContentListItem[]>).next([
          { sourceIdentifier: 'component-id-1', itemProps: { netPrice: 900 } } as TrimbleContentListItem,
        ]);

        const result = [];
        adapter.runPagedSearchQuery(pagedSearchParams).subscribe((results) => {
          result.push(results);
        });
        tick(100);

        await expect(result[0].totalCount).toEqual(1);
        expect(laborHoursFromLaborValueSpy).toHaveBeenCalledWith(
          topazItem.laborHours,
          topazItem.laborValues,
          laborUnit
        );
      }));
    });
  });

  it(' should call discoverySearchAdapter.loadResultFilters on loadResultFilters', () => {
    const searchText = 'test';
    const categoryFilters = [{ filterKey: 'class', filterValue: ['product-class'] } as SearchFilterCategory];

    const loadResultFiltersSpy = jest.spyOn(discoverySearchAdapter, 'loadResultFilters');

    adapter.loadResultFilters(searchText, categoryFilters);

    expect(loadResultFiltersSpy).toHaveBeenCalledWith(searchText, categoryFilters);
  });

  it(' should call discoverySearchAdapter.loadFilterCategories on loadFilterCategories', () => {
    const loadFilterCategoriesSpy = jest.spyOn(discoverySearchAdapter, 'loadFilterCategories');

    adapter.loadFilterCategories();

    expect(loadFilterCategoriesSpy).toHaveBeenCalled();
  });

  it(' should call discoverySearchAdapter.loadFilterSubCategories on loadFilterSubCategories', () => {
    const categoryKey = 'category';
    const categoryValue = 'value';
    const parentCategories = [{ filterKey: 'class', filterValue: ['product-class'] } as SearchFilterCategory];

    const loadFilterSubCategoriesSpy = jest.spyOn(discoverySearchAdapter, 'loadFilterSubCategories');

    adapter.loadFilterSubCategories(categoryKey, categoryValue, parentCategories);

    expect(loadFilterSubCategoriesSpy).toHaveBeenCalledWith(categoryKey, categoryValue, parentCategories);
  });
});
