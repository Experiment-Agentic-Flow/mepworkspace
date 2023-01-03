import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { DiscoverySearchService } from '../services/discovery-search.service';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from '../shared-content-provider-topaz-discovery-data-access.module';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
  ResultFilterCategory,
} from '@hcworkspace/shared/content-search/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import {
  DiscoveryItemResponse,
  DiscoveryPropertyFilter,
  DiscoverySearchFilter,
} from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';

export class DiscoverySearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = false;
  keywordSearchSupported = true;
  resultsFilteringSupported = true;
  resultFilterFields: Array<{ fieldKey: string; fieldDescription: string }> = [];

  constructor(
    private discoverySearchService: DiscoverySearchService,
    private toastService: MepToastService,
    private contentFilters: Array<DiscoveryPropertyFilter>
  ) {}

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    const filters = this.cleanupResultFilters(pagedSearchParams.resultFilters);
    const searchOptions = this.getSearchOptions(pagedSearchParams.searchTerm, filters);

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

  private cleanupResultFilters(resultFilters) {
    if (!resultFilters || resultFilters.length === 0) {
      return [];
    }

    return resultFilters.map((filter) => ({
      property: filter.filterKey,
      values: filter.filterItems.map((filterItem) => {
        let escapedDescription = JSON.stringify(filterItem);
        escapedDescription = escapedDescription.substring(1, escapedDescription.length - 1);

        return escapedDescription;
      }),
    }));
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
