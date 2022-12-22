import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
  ResultFilterCategory,
  SearchFilterCategory
} from '@hcworkspace/shared/content-search/data-access';

import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { Guid } from 'guid-typescript';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { DiscoverySearchService } from '../services/discovery-search.service';
import {
  DiscoveryItemResponse,
  DiscoveryPropertyFilter,
  DiscoverySearchFilter,
  ProductClassification
}
from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';

export class DiscoverySearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = true;
  keywordSearchSupported = true;
  resultsFilteringSupported = true;
  resultFilterFields: Array<{ fieldKey: string; fieldDescription: string }> = [];

  constructor(
    private discoverySearchService: DiscoverySearchService,
    private toastService: MepToastService,
    private contentFilters: Array<DiscoveryPropertyFilter>
  ) {}

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    let filters: Array<DiscoveryPropertyFilter> = [];

    if (pagedSearchParams.resultFilters?.length > 0) {
      filters.push(
        ...pagedSearchParams.resultFilters.map((filter) => ({
          property: filter.filterKey,
          values: filter.filterItems,
        }))
      );
    }

    const searchOptions = this.getSearchOptions(pagedSearchParams.searchTerm, filters);

    pagedSearchParams.filters.forEach((category) => {
      if (category.filterValue) {
        searchOptions.filters.push({
          property: category.filterKey,
          values: category.filterValue,
        });
      }
    });

    return this.discoverySearchService
      .search(pagedSearchParams.pageNumber, pagedSearchParams.pageSize, searchOptions)
      .pipe(
        map((response) => {
          const discoverySearchResults: PagedSearchResults = {
            totalCount: response.totalItems,
            data: response.items.map((item) => ({
              ...discoveryItemMapper.mapToDiscoveryItem(item),
            })),
          };

          return discoverySearchResults;
        }),
        catchError((error) => {
          if (error.status === 400) {
            this.toastService.error(error.error.errors[''][0]);
          }

          return throwError(error);
        })
      );
  }

  loadResultFilters(searchText: string): Observable<Array<ResultFilterCategory>> {
    const searchOptions = this.getSearchOptions(searchText);

    if (!(this.resultFilterFields?.length > 0)) {
      return throwError('Result filter fields are required.');
    }

    const fields = this.resultFilterFields.map((field) => field.fieldKey);

    return this.discoverySearchService.getResultFilters(fields, searchOptions).pipe(
      map((response) => {
        const resultFilters: Array<ResultFilterCategory> = response.items.map((item) => ({
          filterKey: item.identifier,
          filterTitle: this.resultFilterFields.find((field) => field.fieldKey === item.identifier).fieldDescription,
          filterItems: item.item.valueCounts
            .map((valueCount) =>
              item.identifier.toLocaleLowerCase() === 'componentname'
                ? discoveryItemMapper.componentSize({ componentName: valueCount.value } as DiscoveryItemResponse)
                : valueCount.value
            )
            .sort(),
        }));

        return resultFilters;
      }),
      catchError((error) => {
        if (error.status === 400) {
          this.toastService.error(error.error.errors[''][0]);
        }

        return throwError(error);
      })
    );
  }

  loadFilterCategories(): Observable<SearchFilterCategory[]> {
    const drilldownFilters = [
      {
        filterKey: ProductClassification.componentGroup,
        filterHeading: 'Component Group',
        filterValue: undefined,
        id: Guid.create().toString(),
        hasChildren: true,
      },
      {
        filterKey: ProductClassification.manufacturerName,
        filterHeading: 'Manufacturer',
        filterValue: undefined,
        id: Guid.create().toString(),
        hasChildren: true,
      },
    ];
    return of(drilldownFilters);
  }

  loadFilterSubCategories(
    categoryKey: string,
    categoryValue: any,
    parentCategories: SearchFilterCategory[] = []
  ): Observable<any[]> {
    const searchOptions = <DiscoverySearchFilter>{
      filters: [...this.contentFilters]
    };

    // Add any previously selected categories into the filters to be used for the next set of classifications
    if (parentCategories.length > 0) {
      const previouslySelectedCategories = parentCategories.filter((x) => !!x.filterValue);
      previouslySelectedCategories.forEach((category) => {
        searchOptions.filters.push({
          property: category.filterKey,
          values: category.filterValue,
        });
      });
    }

    // Add the currently selected category to the filter when a value has been selected i.e. excluding top level categories
    if (categoryValue) {
      searchOptions.filters.push({ property: categoryKey, values: categoryValue });
    }

    // Set the next categories / classifications to load based on the currently selected category
    let nextClassification: string;
    switch (categoryKey) {
      case ProductClassification.componentGroup:
        nextClassification = parentCategories.length > 0 ? ProductClassification.productClass : categoryKey;
        break;
      case ProductClassification.manufacturerName:
        nextClassification = parentCategories.length > 0 ? ProductClassification.componentGroup : categoryKey;
        break;
      case ProductClassification.productClass:
        nextClassification = ProductClassification.productType;
        break;
    }

    return this.discoverySearchService.componentClassifications(nextClassification, searchOptions).pipe(
      map((response) => {
        const subCategories = response.classifications.items.map((classification) => {
          return {
            id: Guid.create().toString(),
            filterHeading: classification,
            filterKey: response.classifyBy,
            filterValue: [classification],
            hasChildren: response.classifyBy !== ProductClassification.productType,
          } as SearchFilterCategory;
        });
        return subCategories;
      })
    );
  }

  private getSearchOptions(searchText: string, resultFilters: Array<DiscoveryPropertyFilter> = []) {
    return {
      filters: [...this.contentFilters, ...resultFilters],
      search: {
        mode: 'end',
        text: searchText,
      },
    } as DiscoverySearchFilter;
  }
}
