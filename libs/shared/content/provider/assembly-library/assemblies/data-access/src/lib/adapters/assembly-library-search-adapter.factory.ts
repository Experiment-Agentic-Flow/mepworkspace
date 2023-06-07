import { Injectable } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { SharedContentProviderAssemblyLibraryAssembliesDataAccessModule } from '../shared-content-provider-assembly-library-assemblies-data-access.module';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { AssemblyLibrarySearchAdapter } from './assembly-library-search.adapter';

@Injectable({ providedIn: SharedContentProviderAssemblyLibraryAssembliesDataAccessModule })
export class AssemblyLibrarySearchAdapterFactory {
  constructor(
    private assemblyLibrarySearchService: AssemblyLibrarySearchService,
    private toastService: MepToastService
  ) {}

  createAdapter(rootFolderPath: string, categorySearchEnabled = false) {
    const adapter = new AssemblyLibrarySearchAdapter(this.assemblyLibrarySearchService, this.toastService, rootFolderPath, categorySearchEnabled);
    return adapter;
  }
}
