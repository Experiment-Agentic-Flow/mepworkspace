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
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

export class DesignationsSearchAdapter implements ContentSearchAdapter {
  cachedLengthCountSearchResults: LengthCountAssemblyDetail[] = [];
  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = true;
  keywordSearchSupported = false;
  resultsFilteringSupported = false;
  categorySearchLevel: 'leaf' | 'all' = 'all';
  categoryId: string;

  constructor(
    private assemblyLibrarySearchService: AssemblyLibrarySearchService,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private estimatesApi: EstimatesApi,
    private orderBy?: string
  ) {
    this.categoryId = 'Estimating:Designations';
  }

  // No keyword search - only return results for the last selected filter
  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    let result: Observable<AssemblyLibrarySearchResponse>;

    const lastFilter =
      pagedSearchParams.filters.length > 0
        ? pagedSearchParams.filters[pagedSearchParams.filters.length - 1]
        : undefined;

    result = this.assemblyLibrarySearchService.getAssemblies(
      lastFilter?.filterKey,
      pagedSearchParams.pageNumber,
      pagedSearchParams.pageSize,
      this.orderBy,
    );

    return result.pipe(
      tap((response) => (this.cachedLengthCountSearchResults = [...response.items])),
      map((response) => {
        const assemblyLibrarySearchResults: PagedSearchResults = {
          totalCount: response.totalItems,
          data: response.items.map((assembly) => ({ ...assembly, id: assembly.assemblyId, hasDetails: true })),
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
    return this.assemblyLibrarySearchService
      .getRootFolders([this.categoryId], this.orderBy, this.estimatesApi.selectedEstimateId())
      .pipe(
        map((folders) =>
          folders.map(
            (folder) =>
              ({
                id: Guid.create().toString(),
                filterHeading: folder.description,
                filterKey: folder.id,
                hasChildren: folder.hasChildren,
              }) as SearchFilterCategory
          )
        )
      );
  }

  loadFilterSubCategories(categoryKey: string): Observable<SearchFilterCategory[]> {
    return this.assemblyLibrarySearchService
      .getFoldersByParentId(categoryKey, [this.categoryId], this.orderBy, this.estimatesApi.selectedEstimateId())
      .pipe(
        map((folders) =>
          folders.map(
            (folder) =>
              ({
                id: Guid.create().toString(),
                filterHeading: folder.description,
                filterKey: folder.id,
                hasChildren: folder.hasChildren,
              }) as SearchFilterCategory
          )
        )
      );
  }

  loadResultDetails(itemId: string): Observable<{ id: any }[]> {
    return this.assemblyLibrarySearchService.getAssemblyDetails(itemId).pipe(
      map((designation) => {
         // add unique identifier to each item to avoid issues with grids requiring unique keys
        return designation.items.map(item => ({ ...item, id: Guid.create().toString() }));
      })
    );
  }
}
