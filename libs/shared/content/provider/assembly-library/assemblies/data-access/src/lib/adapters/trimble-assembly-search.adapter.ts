import { map, Observable } from 'rxjs';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { AssemblyLibrarySearchResponse } from '../models/assembly-library-search-response';
import { TranslocoService } from '@jsverse/transloco';
import { BaseAssemblySearchAdapter } from './base-assembly-search.adapter';
import { Guid } from 'guid-typescript';

export class TrimbleAssemblySearchAdapter extends BaseAssemblySearchAdapter {
  private readonly trimbleAssembliesCategoryId = 'Estimating:TrimbleAssemblies';
  private region: string;
  
  constructor(
    assemblyLibrarySearchService: AssemblyLibrarySearchService,
    toastService: MepToastService,
    translocoService: TranslocoService,
    region: string,
    orderBy?: string
  ) {
    super(assemblyLibrarySearchService, toastService, translocoService, orderBy);
    this.region = region;
  }

  protected getCategories(): string[] {
    return [this.trimbleAssembliesCategoryId, this.region];
  }

  protected performKeywordSearch(
    pageNumber: number,
    pageSize: number,
    searchTerm: string
  ): Observable<AssemblyLibrarySearchResponse> {
    return this.assemblyLibrarySearchService.getSeededAssembliesByKeywordSearch(pageNumber, pageSize, searchTerm);
  }

  protected performCategorySearch(
    filterKey: string | undefined,
    pageNumber: number,
    pageSize: number
  ): Observable<AssemblyLibrarySearchResponse> {
    return this.assemblyLibrarySearchService.getSeededAssemblies(filterKey, pageNumber, pageSize, this.orderBy);
  }

  loadResultDetails(itemId: string): Observable<{ id: any }[]> {
      return this.assemblyLibrarySearchService.getAssemblySeededDetails(itemId).pipe(
        map((assembly) => {
          // add unique identifier to each item to avoid issues with grids requiring unique keys
          return assembly.items.map(item => ({ ...item, id: Guid.create().toString() }));
        })
      );
    }
}
