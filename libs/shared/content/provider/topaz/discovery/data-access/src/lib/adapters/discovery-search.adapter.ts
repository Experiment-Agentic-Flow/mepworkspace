import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
  ResultFilterCategory,
  SearchFilterCategory
} from '@hcworkspace/shared/content-search/data-access';
import {
  DiscoveryItemResponse,
  DiscoveryPropertyFilter,
  DiscoverySearchFilter
} from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { Guid } from 'guid-typescript';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { DiscoverySearchService } from '../services/discovery-search.service';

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

  private getSearchOptions(searchText: string, resultFilters: Array<DiscoveryPropertyFilter> = []) {
    return {
      filters: [...this.contentFilters, ...resultFilters],
      search: {
        mode: 'end',
        text: searchText,
      },
    } as DiscoverySearchFilter;
  }

  loadFilterCategories(): Observable<SearchFilterCategory[]> {
    const drilldownFilters = [
      {
        filterKey: 'componentGroup',
        filterHeading: 'Component Group',
        filterValue: undefined,
        id: Guid.create().toString(),
        hasChildren: true,
      },
      {
        filterKey: 'manufacturerName',
        filterHeading: 'Manufacturer ',
        filterValue: undefined,
        id: Guid.create().toString(),
        hasChildren: true,
      },
    ];
    return of(<any>drilldownFilters);
  }

  loadFilterSubCategories(
    filterKey: string,
    filterValue: any,
    parentCategories: SearchFilterCategory[] = []
  ): Observable<any[]> {
    const searchOptions = <DiscoverySearchFilter>{
      filters: [
        {
          property: 'ContinentCode',
          values: ['NA'],
        },
        {
          property: 'TradeDisciplines',
          values: ['electrical'],
        },
      ],
    };

    let subCategoryKey: string;
    let subCategoryHasChildren = true;
    console.log({ filterKey, filterValue, parentCategories});

    // Add the currently selected category
    if (filterKey && filterValue) {
      searchOptions.filters.push({ property: filterKey, values: filterValue });
    }

    // Add previously selected categories as filters
    const subCategories = parentCategories.filter((x) => !!x.filterValue);
    if (subCategories.length > 0) {
      const existingSubCategoryFilters = subCategories.map((category) => {
        return {
          property: category.filterKey,
          values: category.filterValue,
        };
      });
      searchOptions.filters.push(...existingSubCategoryFilters);

      switch (filterKey) {
        case 'componentGroup':
          subCategoryKey = 'productClass';
          break;
        case 'productClass':
          subCategoryKey = 'productType';
          subCategoryHasChildren = false;
          break;
      }
    }

    return this.discoverySearchService.componentClassifications(subCategoryKey || filterKey, searchOptions).pipe(
      map((response) => {
        const subCategories = response.classifications.items.map((classification) => {
          return {
            id: Guid.create().toString(),
            filterHeading: classification,
            filterKey: response.classifyBy,
            filterValue: [classification],
            hasChildren: subCategoryHasChildren,
          } as SearchFilterCategory;
        });
        return subCategories;
      })
    );
  }
}
