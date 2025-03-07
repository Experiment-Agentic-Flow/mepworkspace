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
import { TranslocoService } from '@ngneat/transloco';
// import { DesignationsFacade } from '@hcworkspace/shared/content/provider/assembly-library/designations/data-access';

export class DesignationsSearchAdapter implements ContentSearchAdapter {
  cachedLengthCountSearchResults: LengthCountAssemblyDetail[] = [];
  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = true;
  keywordSearchSupported = false;
  resultsFilteringSupported = false;
  categorySearchLevel: 'leaf' | 'all' = 'all';
  scopeId: string;

  constructor(
    private assemblyLibrarySearchService: AssemblyLibrarySearchService,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    // private designationsFacade: DesignationsFacade
  ) {}

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    let result: Observable<AssemblyLibrarySearchResponse>;
    if (!!pagedSearchParams.searchTerm) {
      result = this.assemblyLibrarySearchService.getAssembliesByKeywordSearch(
        pagedSearchParams.pageNumber,
        pagedSearchParams.pageSize,
        pagedSearchParams.searchTerm
      );
    } else {
      const lastFilter = (pagedSearchParams.filters.length > 0)
        ? pagedSearchParams.filters[pagedSearchParams.filters.length - 1]
        : undefined;

      result = this.assemblyLibrarySearchService.getAssemblies(
        lastFilter?.filterKey,
        pagedSearchParams.pageNumber,
        pagedSearchParams.pageSize
      );
    }

    return result.pipe(
      tap((response) => (this.cachedLengthCountSearchResults = [...response.items])),
      map((response) => {
        const assemblyLibrarySearchResults: PagedSearchResults = {
          totalCount: response.totalItems,
          data: response.items.map((assembly) => ({ ...assembly, id: assembly.assemblyId })),
        };

        return assemblyLibrarySearchResults;
      }),
      catchError((error) => {
        this.toastService.error('', 'toastError', 5000, [
          this.translocoService.translate('takeoff.assemblyLibraryUnavailable'),
        ]);

        return throwError(error);
      })
    );
  }

  loadFilterCategories(scopeId: string): Observable<SearchFilterCategory[]> {
    this.scopeId = scopeId;
    return this.assemblyLibrarySearchService.getRootFolders(scopeId).pipe(
      map((folders) =>
        folders.map(
          (folder) =>
            ({
              id: Guid.create().toString(),
              filterHeading: folder.description,
              filterKey: folder.id,
              hasChildren: folder.hasChildren,
              scopeId: scopeId,
            } as SearchFilterCategory)
        )
      )
    )
  }

  // loadFilterSubCategories(categoryKey: string, filterValue: string, parentFilters: SearchFilterCategory[], scopeId: string): Observable<SearchFilterCategory[]> {
  loadFilterSubCategories(categoryKey: string): Observable<SearchFilterCategory[]> {
    return this.assemblyLibrarySearchService.getFoldersByParentId(categoryKey, this.scopeId).pipe(
      map((folders) =>
        folders.map(
          (folder) =>
            ({
              id: Guid.create().toString(),
              filterHeading: folder.description,
              filterKey: folder.id,
              hasChildren: folder.hasChildren,
              scopeId: this.scopeId,
            } as SearchFilterCategory)
        )
      )
    );
  }
}
