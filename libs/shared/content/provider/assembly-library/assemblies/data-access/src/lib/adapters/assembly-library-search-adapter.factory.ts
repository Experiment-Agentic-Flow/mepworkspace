import { Injectable } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SharedContentProviderAssemblyLibraryAssembliesDataAccessModule } from '../shared-content-provider-assembly-library-assemblies-data-access.module';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { AssemblyLibrarySearchServiceNew } from '../services/assembly-library-search-new.service';
import { AssemblyLibrarySearchAdapter } from './assembly-library-search.adapter';
import { TranslocoService } from '@ngneat/transloco';
import { AssembliesApi } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/api';

@Injectable({ providedIn: SharedContentProviderAssemblyLibraryAssembliesDataAccessModule })
export class AssemblyLibrarySearchAdapterFactory {
  constructor(
    private assemblyLibrarySearchService: AssemblyLibrarySearchService,
    private assemblyLibrarySearchServiceNew: AssemblyLibrarySearchServiceNew,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private assembliesApi: AssembliesApi,
  ) {}

  createAdapter(rootFolderPath: string | string[]) {
    const adapter = new AssemblyLibrarySearchAdapter(
      this.assemblyLibrarySearchService,
      this.assemblyLibrarySearchServiceNew,
      this.toastService,
      this.translocoService,
      rootFolderPath,
      this.assembliesApi
    );
    return adapter;
  }
}
