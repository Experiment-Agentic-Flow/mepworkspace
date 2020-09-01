import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, mergeMap, toArray, tap } from 'rxjs/operators';
import {
  ContentSearchProvider,
  PagedSearchParams,
  PagedSearchResults,
  SearchFilterCategory
} from '@hcworkspace/shared/content-search/data-access';
import {
  LuckinsSearchService,
  LuckinsProductCategoryResult,
  LuckinsIdentifierType,
  TSIUniqueIdentifierPair
} from '@hcworkspace/shared/content-providers/luckins/data-access';
import { CategoryFilterKeys } from '../models/category-filter-keys';

@Injectable({ providedIn: 'root' })
export class LuckinsSearchProvider implements ContentSearchProvider {
  paginationMode: 'client' | 'server' = 'server';
  pageSize = 60;
  filterCategoriesSupported = true;
  private filterSearchKeys = [CategoryFilterKeys.minorRange.toString()];
  private searchResults = [];

  constructor(private luckinsSearchService: LuckinsSearchService) {}

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    console.dir(pagedSearchParams.filters);
    if (
      pagedSearchParams.filters &&
      pagedSearchParams.filters.some(f => this.filterSearchKeys.indexOf(f.filterKey) >= 0)
    ) {
      return this.luckinsSearchService
        .searchByCategoryFilters(
          pagedSearchParams.filters.map(f => f.filterValue).filter(filterValue => !!filterValue),
          pagedSearchParams.pageSize
        )
        .pipe(
          map(results => ({
            data: results.map(result => ({ id: result.tsiItemCode, ...result })),
            totalCount: results.length
          }))
        );
    }

    if (pagedSearchParams.pageNumber === 1) {
      return this.luckinsSearchService
        .search({ searchWords: pagedSearchParams.searchTerm, pageSize: pagedSearchParams.pageSize })
        .pipe(
          tap(results => (this.searchResults = [...results])),
          mergeMap(r => r),
          map(i => ({ id: i.tsiItemCode, ...i })),
          toArray(),
          map(results => ({ data: results.slice(0, pagedSearchParams.pageSize), totalCount: results.length }))
        );
    }

    const startIndex = (pagedSearchParams.pageNumber - 1) * pagedSearchParams.pageSize;
    const pageResults = this.searchResults.slice(startIndex, startIndex + pagedSearchParams.pageSize);
    return this.luckinsSearchService.lookupItems(pageResults).pipe(
      mergeMap(r => r),
      map(i => ({ id: i.tsiItemCode, ...i })),
      toArray(),
      map(results => ({ data: results, totalCount: this.searchResults.length }))
    );
  }

  loadFilterCategories(): Observable<SearchFilterCategory[]> {
    const drilldownFilters = [
      {
        filterKey: CategoryFilterKeys.manufacturers,
        filterHeading: 'Manufacturers'
      },
      {
        filterKey: CategoryFilterKeys.ranges,
        filterHeading: 'Ranges'
      },
      {
        filterKey: CategoryFilterKeys.commodities,
        filterHeading: 'Commodities'
      }
    ];
    return of(<any>drilldownFilters);
  }

  loadFilterSubCategories(
    filterKey: string,
    filterValue: TSIUniqueIdentifierPair,
    parentCategories: SearchFilterCategory[]
  ): Observable<SearchFilterCategory[]> {
    switch (filterKey) {
      case CategoryFilterKeys.manufacturers: {
        return <any>(
          this.luckinsSearchService
            .getManufacturers()
            .pipe(
              map(manufacturers =>
                manufacturers.map(manufacturer =>
                  this.mapToFilterCategory(
                    manufacturer,
                    CategoryFilterKeys.manufacturer,
                    LuckinsIdentifierType.INFORMATION_PROVIDER
                  )
                )
              )
            )
        );
      }
      case CategoryFilterKeys.manufacturer: {
        return <any>(
          this.luckinsSearchService
            .getMajorRanges(filterValue.tSIUniqueIdentifier)
            .pipe(
              map(majorRanges =>
                majorRanges.map(range =>
                  this.mapToFilterCategory(
                    range,
                    CategoryFilterKeys.majorRange,
                    LuckinsIdentifierType.PRODUCT_RANGE_MAJOR
                  )
                )
              )
            )
        );
      }
      case CategoryFilterKeys.majorRange: {
        const manufacturerCode = parentCategories.find(x => x.filterKey === CategoryFilterKeys.manufacturer).filterValue
          .tSIUniqueIdentifier;
        return <any>(
          this.luckinsSearchService
            .getMinorRanges(manufacturerCode, filterValue.tSIUniqueIdentifier)
            .pipe(
              map(minorRanges =>
                minorRanges.map(range =>
                  this.mapToFilterCategory(
                    range,
                    CategoryFilterKeys.minorRange,
                    LuckinsIdentifierType.PRODUCT_RANGE_MINOR,
                    false
                  )
                )
              )
            )
        );
      }
    }
  }

  private mapToFilterCategory(
    category: LuckinsProductCategoryResult,
    key: CategoryFilterKeys,
    luckinsIdentifierType: LuckinsIdentifierType,
    hasChildren = true
  ): SearchFilterCategory {
    return {
      filterKey: key,
      filterValue: <TSIUniqueIdentifierPair>{
        tSIUniqueIdentifierType: luckinsIdentifierType,
        tSIUniqueIdentifier: category.code
      },
      filterHeading: category.description,
      hasChildren: hasChildren
    };
  }
}
