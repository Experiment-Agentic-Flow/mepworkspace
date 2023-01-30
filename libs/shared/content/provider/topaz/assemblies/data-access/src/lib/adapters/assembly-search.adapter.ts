import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
  SearchFilterCategory,
} from '@hcworkspace/shared/content-search/data-access';
import { catchError, map, tap } from 'rxjs/operators';
import { AssemblyDetail, LengthCountAssemblyDetail, SearchResponse } from '@hcworkspace/shared/content/provider/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { AssemblySearchService } from '../services/assembly-search.service';
import { SharedContentProviderTopazAssembliesDataAccessModule } from '../shared-content-provider-topaz-assemblies-data-access.module';
import { Guid } from 'guid-typescript';
import {
  AssemblyClassification,
  AssemblyPropertyFilter,
  AssemblySearchFilter,
} from '@hcworkspace/shared/content/provider/topaz/assemblies/model';

@Injectable({ providedIn: SharedContentProviderTopazAssembliesDataAccessModule })
export class AssemblySearchAdapter implements ContentSearchAdapter {
  cachedSearchResults: AssemblyDetail[] = [];
  cachedLengthCountSearchResults: LengthCountAssemblyDetail[] = [];

  constructor(
    private assemblySearchService: AssemblySearchService,
    private toastService: ToastService,
    private contentFilters: AssemblyPropertyFilter[]
  ) {}

  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = true;
  keywordSearchSupported = true;
  resultsFilteringSupported = false;

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    const filters = pagedSearchParams.filters
      ?.filter((category) => !!category.filterValue)
      .map((category) => ({
        property: category.filterKey,
        values: category.filterValue,
      }));

    let getAssemblies: Observable<SearchResponse<LengthCountAssemblyDetail>>;

    if (!!pagedSearchParams.searchTerm) {
      const searchOptions = this.getSearchOptions(pagedSearchParams.searchTerm, filters);
      getAssemblies = this.assemblySearchService.searchLengthCountAssemblies(
        pagedSearchParams.pageNumber,
        pagedSearchParams.pageSize,
        searchOptions
      );
    } else {
      getAssemblies = this.assemblySearchService.assemblyViews(
        pagedSearchParams.pageNumber,
        pagedSearchParams.pageSize,
        filters
      );
    }

    const result = getAssemblies.pipe(
      tap((response) => (this.cachedLengthCountSearchResults = [...response.items])),
      map((response) => {
        const assemblySearchResults: PagedSearchResults = {
          totalCount: response.totalItems,
          data: response.items.map((assembly) => ({ ...assembly, id: assembly.assemblyId })),
        };

        return assemblySearchResults;
      }),
      catchError((error) => {
        if (error.status === 400) {
          this.toastService.error(error.error.errors[''][0]);
        }

        return throwError(error);
      })
    );

    return result;
  }

  loadFilterCategories(): Observable<SearchFilterCategory[]> {
    const drilldownFilters = [
      {
        filterKey: AssemblyClassification.componentGroup,
        filterHeading: 'Assembly Group',
        filterValue: undefined,
        id: Guid.create().toString(),
        hasChildren: true,
      },
      // {
      //   filterKey: 'subGroup',
      //   filterHeading: 'Subgroup',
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
    const searchOptions = <AssemblySearchFilter>{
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
        case AssemblyClassification.componentGroup:
          classificationToLoad = AssemblyClassification.assemblyClass;
          break;
        case AssemblyClassification.manufacturerName:
          classificationToLoad = AssemblyClassification.componentGroup;
          break;
        case AssemblyClassification.assemblyClass:
          classificationToLoad = AssemblyClassification.assemblyType;
          break;
      }
    } else {
      // Top level category with no values i.e. no filters to generate. Load classifications for the current category
      classificationToLoad = categoryKey;
    }

    return this.assemblySearchService.assemblyClassifications(classificationToLoad, searchOptions).pipe(
      map((response) => {
        const subCategories = response.classifications.items.map((classificationValue) => {
          return {
            id: Guid.create().toString(),
            filterHeading: classificationValue,
            filterKey: response.classifyBy,
            filterValue: [classificationValue],
            hasChildren: response.classifyBy !== AssemblyClassification.assemblyType,
          } as SearchFilterCategory;
        });
        return subCategories;
      })
    );
  }

  private getSearchOptions(searchText: string, filters: Array<AssemblyPropertyFilter> = []) {
    return {
      filters: [...this.contentFilters, ...filters],
      search: {
        mode: 'end',
        text: searchText,
      },
    } as AssemblySearchFilter;
  }
}
