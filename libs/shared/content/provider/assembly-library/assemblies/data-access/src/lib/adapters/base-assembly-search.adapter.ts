import { Observable, throwError } from 'rxjs';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
  SearchFilterCategory,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { catchError, map, tap } from 'rxjs/operators';
import { LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Guid } from 'guid-typescript';
import { AssemblyLibrarySearchResponse } from '../models/assembly-library-search-response';
import { TranslocoService } from '@jsverse/transloco';

/**
 * Base adapter class for assembly search functionality.
 * Provides common implementation for ContentSearchAdapter interface.
 */
export abstract class BaseAssemblySearchAdapter implements ContentSearchAdapter {
  cachedLengthCountSearchResults: LengthCountAssemblyDetail[] = [];
  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = true;
  keywordSearchSupported = true;
  resultsFilteringSupported = false;
  categorySearchLevel: 'leaf' | 'all' = 'all';

  protected constructor(
    protected assemblyLibrarySearchService: AssemblyLibrarySearchService,
    protected toastService: MepToastService,
    protected translocoService: TranslocoService,
    protected orderBy?: string
  ) {}

  protected abstract getCategories(): string[];

  protected abstract performKeywordSearch(
    pageNumber: number,
    pageSize: number,
    searchTerm: string
  ): Observable<AssemblyLibrarySearchResponse>;

  protected abstract performCategorySearch(
    filterKey: string | undefined,
    pageNumber: number,
    pageSize: number
  ): Observable<AssemblyLibrarySearchResponse>;

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    let result: Observable<AssemblyLibrarySearchResponse>;

    if (!!pagedSearchParams.searchTerm) {
      result = this.performKeywordSearch(
        pagedSearchParams.pageNumber,
        pagedSearchParams.pageSize,
        pagedSearchParams.searchTerm
      );
    } else {
      const lastFilter =
        pagedSearchParams.filters.length > 0
          ? pagedSearchParams.filters[pagedSearchParams.filters.length - 1]
          : undefined;

      result = this.performCategorySearch(
        lastFilter?.filterKey,
        pagedSearchParams.pageNumber,
        pagedSearchParams.pageSize
      );
    }

    return result.pipe(
      tap((response) => (this.cachedLengthCountSearchResults = [...response.items])),
      map((response) => this.mapToPagedSearchResults(response)),
      catchError((error) => this.handleError(error))
    );
  }

  loadFilterCategories(): Observable<SearchFilterCategory[]> {
    return this.assemblyLibrarySearchService
      .getRootFolders(this.getCategories(), this.orderBy)
      .pipe(map((folders) => folders.map((folder) => this.mapToSearchFilterCategory(folder))));
  }

  loadFilterSubCategories(categoryKey: string): Observable<SearchFilterCategory[]> {
    return this.assemblyLibrarySearchService
      .getFoldersByParentId(categoryKey, this.getCategories(), this.orderBy)
      .pipe(map((folders) => folders.map((folder) => this.mapToSearchFilterCategory(folder))));
  }

  protected mapToPagedSearchResults(response: AssemblyLibrarySearchResponse): PagedSearchResults {
    return {
      totalCount: response.totalItems,
      data: response.items.map((assembly) => ({ ...assembly, id: assembly.assemblyId, hasDetails: true })),
    };
  }

  protected mapToSearchFilterCategory(folder: any): SearchFilterCategory {
    return {
      id: Guid.create().toString(),
      filterHeading: folder.description,
      filterKey: folder.id,
      hasChildren: folder.hasChildren,
    } as SearchFilterCategory;
  }

  protected handleError(error: any): Observable<never> {
    this.toastService.error('', 'toastError', 5000, [
      this.translocoService.translate('takeoff.assemblyLibraryUnavailable'),
    ]);

    return throwError(error);
  }

  loadResultDetails(itemId: string): Observable<any> {
    return this.assemblyLibrarySearchService.getAssemblyDetails(itemId).pipe(
      map((assembly) => {
         // add unique identifier to each item to avoid issues with grids requiring unique keys
        assembly.items = assembly.items.map(item => ({ ...item, id: Guid.create().toString() }));
        return assembly;
      })
    );
  }
}
