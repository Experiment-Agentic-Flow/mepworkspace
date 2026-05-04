import { Observable } from 'rxjs';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { AssemblyLibrarySearchResponse } from '@hcworkspace/shared/content/provider/model';
import { TranslocoService } from '@jsverse/transloco';
import { BaseAssemblySearchAdapter } from './base-assembly-search.adapter';

export class AssemblyLibrarySearchAdapter extends BaseAssemblySearchAdapter {
  private readonly assemblyLibraryCategoryId = 'Estimating:Assemblies';

  constructor(
    assemblyLibrarySearchService: AssemblyLibrarySearchService,
    toastService: MepToastService,
    translocoService: TranslocoService,
    orderBy?: string
  ) {
    super(assemblyLibrarySearchService, toastService, translocoService, orderBy);
  }

  protected getCategories(): string[] {
    return [this.assemblyLibraryCategoryId];
  }

  protected performKeywordSearch(
    pageNumber: number,
    pageSize: number,
    searchTerm: string
  ): Observable<AssemblyLibrarySearchResponse> {
    return this.assemblyLibrarySearchService.getAssembliesByKeywordSearch(pageNumber, pageSize, searchTerm);
  }

  protected performCategorySearch(
    filterKey: string | undefined,
    pageNumber: number,
    pageSize: number
  ): Observable<AssemblyLibrarySearchResponse> {
    return this.assemblyLibrarySearchService.getAssemblies(filterKey, pageNumber, pageSize, this.orderBy);
  }
}
