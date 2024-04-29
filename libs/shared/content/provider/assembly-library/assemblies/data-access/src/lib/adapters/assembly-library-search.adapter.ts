import { Observable, forkJoin, throwError, filter } from 'rxjs';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
  SearchFilterCategory,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { AssemblyLibrarySearchServiceNew } from '../services/assembly-library-search-new.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Guid } from 'guid-typescript';
import { AssemblyLibrarySearchResponse } from '../models/assembly-library-search-response';
import { TranslocoService } from '@ngneat/transloco';
import { AssembliesApi } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/api';

export class AssemblyLibrarySearchAdapter implements ContentSearchAdapter {
  cachedLengthCountSearchResults: LengthCountAssemblyDetail[] = [];
  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = true;
  keywordSearchSupported = true;
  resultsFilteringSupported = false;
  categorySearchLevel: 'leaf' | 'all' = 'all';
  featureDevTrimbleCreatorReplacement: boolean = false;

  constructor(
    private assemblyLibrarySearchService: AssemblyLibrarySearchService,
    private assemblyLibrarySearchServiceNew: AssemblyLibrarySearchServiceNew,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private rootFolderPath: string | string[],
    private assembliesApi: AssembliesApi,
  ) {
    this.assembliesApi.featureDevTrimbleCreatorReplacement$.subscribe((featureFlag) => {
      this.featureDevTrimbleCreatorReplacement = featureFlag;
    });
  }

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    let result: Observable<AssemblyLibrarySearchResponse>;
    if (!!pagedSearchParams.searchTerm) {
      if (this.featureDevTrimbleCreatorReplacement) {
        result = this.assemblyLibrarySearchServiceNew.getAssembliesByKeywordSearch(
          pagedSearchParams.pageNumber,
          pagedSearchParams.pageSize,
          pagedSearchParams.searchTerm
        );
      } else {
        result = this.assemblyLibrarySearchService.getAssembliesByKeywordSearch(
          this.rootFolderPath,
          pagedSearchParams.pageSize,
          pagedSearchParams.searchTerm
        );
      }
    } else {
      const lastFilter = (pagedSearchParams.filters.length > 1)
        ? pagedSearchParams.filters.pop()
        : pagedSearchParams.filters[pagedSearchParams.filters.length - 1];
      
      if (this.featureDevTrimbleCreatorReplacement) {
        result = this.assemblyLibrarySearchServiceNew.getAssemblies(
          lastFilter.filterKey,
          pagedSearchParams.pageNumber,
          pagedSearchParams.pageSize
        );
      } else {
        result = this.assemblyLibrarySearchService.getAssemblies(
          lastFilter.filterKey,
          pagedSearchParams.pageNumber,
          pagedSearchParams.pageSize
        );
      }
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
    // New Workbench Endpoint
    if (this.featureDevTrimbleCreatorReplacement) {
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

    return this.assemblyLibrarySearchService.getRootFolders(this.rootFolderPath).pipe(
      switchMap((rootFolders) => {
        const filterCategories$ = rootFolders
          .map((rootFolder) =>
            this.assemblyLibrarySearchService.getFoldersByParentId(rootFolder.id).pipe(
              map((folders) =>
                folders.map(
                  (folder) =>
                    ({
                      id: Guid.create().toString(),
                      filterHeading: folder.name,
                      filterKey: folder.id,
                      filterValue: folder.path,
                      hasChildren: true,
                    } as SearchFilterCategory)
                )
              )
            )
          );

        return forkJoin(filterCategories$).pipe(
          map((filterCategories) =>
            filterCategories.reduce((acc, category) => {
              acc.push(...category);
              return acc;
            }, [])
          )
        );
      })
    );
  }

  loadFilterSubCategories(categoryKey: string): Observable<SearchFilterCategory[]> {
    // New Workbench Endpoint
    if (this.featureDevTrimbleCreatorReplacement) {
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

    return this.assemblyLibrarySearchService.getFoldersByParentId(categoryKey).pipe(
      map((folders) =>
        folders.map(
          (folder) =>
            ({
              id: Guid.create().toString(),
              filterHeading: folder.name,
              filterKey: folder.id,
              filterValue: folder.path,
              hasChildren: true,
            } as SearchFilterCategory)
        )
      )
    );
  }
}
