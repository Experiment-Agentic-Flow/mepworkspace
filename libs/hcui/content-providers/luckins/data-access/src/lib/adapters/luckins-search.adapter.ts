import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, mergeMap, toArray, tap } from 'rxjs/operators';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
  SearchFilterCategory,
} from '@hcworkspace/shared/content-search/data-access';

import { CategoryFilterKeys } from '../models/category-filter-keys';
import { Guid } from 'guid-typescript';
import { LuckinsSearchService } from '../services/luckins-search.service';
import { LuckinsIdentifierType } from '../models/luckins-identifier-type.enum';
import { LuckinsProductCategoryResult } from '../models/luckins-product-category-result.model';
import { TSIUniqueIdentifierPair } from '../models/luckins-identifier-pair.model';

@Injectable({ providedIn: 'root' })
export class LuckinsSearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = true;
  keywordSearchSupported = true;
  resultsFilteringSupported = false;
  contentFilters = [];

  private filterSearchKeys = [CategoryFilterKeys.minorRange.toString()];
  private searchResults = [];

  constructor(private luckinsSearchService: LuckinsSearchService) {}

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    if (pagedSearchParams.pageNumber === 1) {
      if (
        pagedSearchParams.filters &&
        pagedSearchParams.filters.some((f) => this.filterSearchKeys.indexOf(f.filterKey) >= 0) &&
        (pagedSearchParams.searchTerm == null || pagedSearchParams.searchTerm.length === 0)
      ) {
        return this.luckinsSearchService
          .searchByCategoryFilters(
            pagedSearchParams.filters
              .map((f) => f.filterValue)
              .filter((filterValue) => !!filterValue.tSIUniqueIdentifier),
            pagedSearchParams.pageSize
          )
          .pipe(
            tap((results) => (this.searchResults = [...results])),
            mergeMap((r) => r),
            map((i) => ({ id: i.tsiItemCode, ...i })),
            toArray(),
            map((results) => ({ data: results.slice(0, pagedSearchParams.pageSize), totalCount: results.length }))
          );
      }

      if (pagedSearchParams.searchTerm?.length > 0) {
        return this.luckinsSearchService
          .search({
            searchWords: pagedSearchParams.searchTerm,
            pageSize: pagedSearchParams.pageSize,
            tsiUniqueIdentifierPairs: pagedSearchParams.filters
              ? pagedSearchParams.filters
                  .map((f) => f.filterValue)
                  .filter((filterValue) => !!filterValue.tSIUniqueIdentifier)
              : undefined,
          })
          .pipe(
            tap((results) => (this.searchResults = [...results])),
            mergeMap((r) => r),
            map((i) => ({ id: i.tsiItemCode, ...i })),
            toArray(),
            map((results) => ({ data: results.slice(0, pagedSearchParams.pageSize), totalCount: results.length }))
          );
      }
    }

    const startIndex = (pagedSearchParams.pageNumber - 1) * pagedSearchParams.pageSize;
    const pageResults = this.searchResults.slice(startIndex, startIndex + pagedSearchParams.pageSize);
    return this.luckinsSearchService.lookupItems(pageResults).pipe(
      mergeMap((r) => r),
      map((i) => ({ id: i.tsiItemCode, ...i })),
      toArray(),
      map((results) => ({ data: results, totalCount: this.searchResults.length }))
    );
  }

  loadFilterCategories(): Observable<SearchFilterCategory[]> {
    const drilldownFilters = [
      {
        filterKey: CategoryFilterKeys.manufacturers,
        filterHeading: 'Manufacturers',
        filterValue: {
          tSIUniqueIdentifier: '',
          tSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER,
        },
        id: Guid.create().toString(),
        hasChildren: true,
      },
      {
        filterKey: CategoryFilterKeys.commodities,
        filterHeading: 'Commodities',
        filterValue: {
          tSIUniqueIdentifier: '',
          tSIUniqueIdentifierType: LuckinsIdentifierType.COMMODITY_CODE_GENERAL,
        },
        id: Guid.create().toString(),
        hasChildren: true,
      },
    ];
    return of(<any>drilldownFilters);
  }

  loadFilterSubCategories(
    filterKey: string,
    filterValue: TSIUniqueIdentifierPair,
    parentCategories: SearchFilterCategory[] = []
  ): Observable<SearchFilterCategory[]> {
    let subCategoryFilterKey: CategoryFilterKeys;
    let subCategoryIndentifierType: LuckinsIdentifierType;
    let hasChildren = true;
    const tSIUniqueIdentifierPairs = [
      ...parentCategories
        .map((category) => category.filterValue)
        .filter((filterValue) => !!filterValue.tSIUniqueIdentifier),
      filterValue,
    ];

    switch (filterKey) {
      case CategoryFilterKeys.commodities:
        subCategoryFilterKey = CategoryFilterKeys.commodity;
        subCategoryIndentifierType = LuckinsIdentifierType.COMMODITY_CODE_GENERAL;
        break;
      case CategoryFilterKeys.commodity:
        subCategoryFilterKey = CategoryFilterKeys.commodityCodeMajor;
        subCategoryIndentifierType = LuckinsIdentifierType.COMMODITY_CODE_MAJOR;
        break;
      case CategoryFilterKeys.commodityCodeMajor:
        subCategoryFilterKey = CategoryFilterKeys.commodityCodeMinor;
        subCategoryIndentifierType = LuckinsIdentifierType.COMMODITY_CODE_MINOR;
        break;
      case CategoryFilterKeys.manufacturers:
      case CategoryFilterKeys.commodityCodeMinor:
        subCategoryFilterKey = CategoryFilterKeys.manufacturer;
        subCategoryIndentifierType = LuckinsIdentifierType.INFORMATION_PROVIDER;
        break;
      case CategoryFilterKeys.manufacturer:
        subCategoryFilterKey = CategoryFilterKeys.majorRange;
        subCategoryIndentifierType = LuckinsIdentifierType.PRODUCT_RANGE_MAJOR;
        break;
      case CategoryFilterKeys.majorRange:
        subCategoryFilterKey = CategoryFilterKeys.minorRange;
        subCategoryIndentifierType = LuckinsIdentifierType.PRODUCT_RANGE_MINOR;
        hasChildren = false;
        break;
    }

    return <any>(
      this.luckinsSearchService
        .getProductCategories(tSIUniqueIdentifierPairs)
        .pipe(
          map((categories) =>
            categories.map((category) =>
              this.mapToFilterCategory(category, subCategoryFilterKey, subCategoryIndentifierType, hasChildren)
            )
          )
        )
    );
  }

  private mapToFilterCategory(
    category: LuckinsProductCategoryResult,
    key: CategoryFilterKeys,
    luckinsIdentifierType: LuckinsIdentifierType,
    hasChildren: boolean
  ): SearchFilterCategory {
    return {
      filterKey: key,
      filterValue: <TSIUniqueIdentifierPair>{
        tSIUniqueIdentifierType: luckinsIdentifierType,
        tSIUniqueIdentifier: category.code,
      },
      filterHeading: category.description,
      hasChildren: hasChildren,
      id: Guid.create().toString(),
    };
  }
}
