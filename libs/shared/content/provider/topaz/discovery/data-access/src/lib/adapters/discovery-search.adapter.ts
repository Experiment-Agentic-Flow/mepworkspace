import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
  ResultFilterCategory,
  SearchFilterCategory,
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
  ProductClassification,
} from '@hcworkspace/shared/content/provider/topaz/discovery/model';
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

    filters = this.cleanupResultFilters(pagedSearchParams.resultFilters);

    pagedSearchParams.filters?.forEach((category) => {
      if (category.filterValue) {
        filters.push({
          property: category.filterKey,
          values: category.filterValue,
        });
      }
    });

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

  loadFilterCategories(): Observable<SearchFilterCategory[]> {
    const drilldownFilters = [
      {
        filterKey: ProductClassification.componentGroup,
        filterHeading: 'Component Group',
        filterValue: undefined,
        id: Guid.create().toString(),
        hasChildren: true,
      },
      // Disabled until Topaz supports >5 filters
      // {
      //   filterKey: ProductClassification.manufacturerName,
      //   filterHeading: 'Manufacturer',
      //   filterValue: undefined,
      //   id: Guid.create().toString(),
      //   hasChildren: true,
      // },
    ];
    return of(drilldownFilters);
  }

  loadFilterSubCategories(
    categoryKey: string,
    categoryValue: any,
    parentCategories: SearchFilterCategory[]
  ): Observable<any[]> {
    let classificationToLoad: string;
    const searchOptions = <DiscoverySearchFilter>{
      filters: [...this.contentFilters],
    };

    if (categoryValue) {
      const previouslySelectedCategories = parentCategories.filter((x) => !!x.filterValue);
      previouslySelectedCategories.forEach((category) => {
        searchOptions.filters.push({
          property: category.filterKey,
          values: category.filterValue,
        });
      });

      searchOptions.filters.push({ property: categoryKey, values: categoryValue });

      // Determine the next set of classifications to load based on the current category key
      switch (categoryKey) {
        case ProductClassification.componentGroup:
          classificationToLoad = ProductClassification.productClass;
          break;
        case ProductClassification.manufacturerName:
          classificationToLoad = ProductClassification.componentGroup;
          break;
        case ProductClassification.productClass:
          classificationToLoad = ProductClassification.productType;
          break;
      }
    } else {
      // Top level category with no values i.e. no filters to generate. Load classifications for the current category
      classificationToLoad = categoryKey;
    }

    return this.discoverySearchService.componentClassifications(classificationToLoad, searchOptions).pipe(
      map((response) => {
        const subCategories = response.classifications.items.map((classificationValue) => {
          return {
            id: Guid.create().toString(),
            filterHeading: classificationValue,
            filterKey: response.classifyBy,
            filterValue: [classificationValue],
            hasChildren: response.classifyBy !== ProductClassification.productType,
          } as SearchFilterCategory;
        });
        return subCategories;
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

  private getSearchOptions(searchText: string, filters: Array<DiscoveryPropertyFilter> = []) {
    return {
      filters: [...this.contentFilters, ...filters],
      search: {
        mode: 'end',
        text: searchText,
      },
    } as DiscoverySearchFilter;
  }
}
