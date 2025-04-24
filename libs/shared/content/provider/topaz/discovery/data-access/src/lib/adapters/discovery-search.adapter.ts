import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
  ResultFilterCategory,
  SearchFilterCategory,
} from '@hcworkspace/shared/content/unified-search/data-access';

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
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

export class DiscoverySearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = true;
  keywordSearchSupported = true;
  resultsFilteringSupported = true;
  private readonly CLASSIFICATIONS_PAGE_SIZE = 1000;

  constructor(
    private discoverySearchService: DiscoverySearchService,
    private toastService: MepToastService,
    private providerFilters: Array<DiscoveryPropertyFilter>,
    public resultFilters: Array<{ filterProperty: string; filterHeading: string }>,
    public laborUnits: LaborUnits
  ) {}

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    let filters: Array<DiscoveryPropertyFilter> = [];

    filters = this.cleanupResultFilters(pagedSearchParams.resultFilters);

    if (pagedSearchParams.filters?.length > 0) {
      filters.push(...this.mapDiscoveryPropertyFilter(pagedSearchParams.filters));
    }

    const searchOptions = this.getSearchOptions(pagedSearchParams.searchTerm, filters);

    return this.discoverySearchService
      .search(pagedSearchParams.pageNumber, pagedSearchParams.pageSize, searchOptions)
      .pipe(
        /* While applying result filters sending No Content Status Code
        instead of sending empty results for no results found from discovery API
        Because of that grid showing previous results to avoid that added below map line*/
        map((response) => response ?? { totalItems: 0, items: [] }),
        map((response) => {
          const discoverySearchResults: PagedSearchResults = {
            totalCount: response.totalItems,
            data: response.items.map((item) => ({
              ...discoveryItemMapper.mapToDiscoveryItem(item, this.laborUnits),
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

  loadResultFilters(
    searchText: string,
    categoryFilters?: SearchFilterCategory[]
  ): Observable<Array<ResultFilterCategory>> {
    let searchOptions: DiscoverySearchFilter;

    if (categoryFilters?.length > 0) {
      searchOptions = this.getSearchOptions(searchText, this.mapDiscoveryPropertyFilter(categoryFilters));
    } else {
      searchOptions = this.getSearchOptions(searchText);
    }

    if (!(this.resultFilters?.length > 0)) {
      return throwError('Result filter fields are required.');
    }

    const fields = this.resultFilters.map((field) => field.filterProperty);

    return this.discoverySearchService.getResultFilters(fields, searchOptions).pipe(
      map((response) => {
        const resultFilters: Array<ResultFilterCategory> = response.items.map((item) => ({
          filterKey: item.identifier,
          filterTitle: this.resultFilters.find((field) => field.filterProperty === item.identifier).filterHeading,
          filterItems: !item.item.valueCounts ? [] : item.item.valueCounts
            ?.map((valueCount) =>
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
    parentCategories: SearchFilterCategory[]
  ): Observable<any[]> {
    let classificationToLoad: string;
    const searchOptions = <DiscoverySearchFilter>{
      filters: [...this.providerFilters],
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

    return this.discoverySearchService
      .componentClassifications(classificationToLoad, this.CLASSIFICATIONS_PAGE_SIZE, searchOptions)
      .pipe(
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
        let escapedDescription = JSON.stringify(
          filter.filterKey === 'componentName' ? discoveryItemMapper.revertComponentSize(filterItem) : filterItem
        );
        escapedDescription = escapedDescription.substring(1, escapedDescription.length - 1);

        return escapedDescription;
      }),
    }));
  }

  private getSearchOptions(searchText: string, filters: Array<DiscoveryPropertyFilter> = []) {
    return {
      filters: [...this.providerFilters, ...filters],
      search: {
        mode: 'end',
        text: searchText,
      },
    } as DiscoverySearchFilter;
  }

  private mapDiscoveryPropertyFilter(filterCategories: Array<SearchFilterCategory>) {
    return filterCategories
      .filter((categoryFilter) => !!categoryFilter.filterValue)
      .map((categoryFilter) => ({
        property: categoryFilter.filterKey,
        values: categoryFilter.filterValue,
      }));
  }
}
