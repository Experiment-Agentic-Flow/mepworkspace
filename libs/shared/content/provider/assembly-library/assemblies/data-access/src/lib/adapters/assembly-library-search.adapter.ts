import { Observable, throwError } from 'rxjs';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
  SearchFilterCategory,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { catchError, map, tap } from 'rxjs/operators';
import { LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
import { AssemblyLibrarySearchServiceNew } from '../services/assembly-library-search-new.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Guid } from 'guid-typescript';
import { AssemblyLibrarySearchResponse } from '../models/assembly-library-search-response';
import { TranslocoService } from '@ngneat/transloco';

export class AssemblyLibrarySearchAdapter implements ContentSearchAdapter {
  cachedLengthCountSearchResults: LengthCountAssemblyDetail[] = [];
  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = true;
  keywordSearchSupported = true;
  resultsFilteringSupported = false;
  categorySearchLevel: 'leaf' | 'all' = 'all';

  constructor(
    private assemblyLibrarySearchServiceNew: AssemblyLibrarySearchServiceNew,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
  ) {}

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    let result: Observable<AssemblyLibrarySearchResponse>;
    if (!!pagedSearchParams.searchTerm) {
      result = this.assemblyLibrarySearchServiceNew.getAssembliesByKeywordSearch(
        pagedSearchParams.pageNumber,
        pagedSearchParams.pageSize,
        pagedSearchParams.searchTerm
      );
    } else {
      const lastFilter = (pagedSearchParams.filters.length > 0)
        ? pagedSearchParams.filters[pagedSearchParams.filters.length - 1]
        : undefined;
      
      result = this.assemblyLibrarySearchServiceNew.getAssemblies(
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

  loadFilterCategories(): Observable<SearchFilterCategory[]> {
    return this.assemblyLibrarySearchServiceNew.getRootFolders().pipe(
      map((folders) =>
        folders.map(
          (folder) =>
            ({
              id: Guid.create().toString(),
              filterHeading: folder.description,
              filterKey: folder.id,
              hasChildren: folder.hasChildren,
            } as SearchFilterCategory)
        )
      )
    )
  }

  loadFilterSubCategories(categoryKey: string): Observable<SearchFilterCategory[]> {
    return this.assemblyLibrarySearchServiceNew.getFoldersByParentId(categoryKey).pipe(
      map((folders) =>
        folders.map(
          (folder) =>
            ({
              id: Guid.create().toString(),
              filterHeading: folder.description,
              filterKey: folder.id,
              hasChildren: folder.hasChildren,
            } as SearchFilterCategory)
        )
      )
    );
  }
}
