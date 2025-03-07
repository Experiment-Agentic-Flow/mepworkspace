import { Injectable } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SharedContentProviderAssemblyLibraryAssembliesDataAccessModule } from '../shared-content-provider-assembly-library-assemblies-data-access.module';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { AssemblyLibrarySearchAdapter } from './assembly-library-search.adapter';
import { DesignationsSearchAdapter } from './designations-search.adapter';
import { TranslocoService } from '@ngneat/transloco';
import { DesignationsApi } from '@hcworkspace/hcui/takeoff/designations/api';

@Injectable({ providedIn: SharedContentProviderAssemblyLibraryAssembliesDataAccessModule })
export class AssemblyLibrarySearchAdapterFactory {
  constructor(
    private assemblyLibrarySearchService: AssemblyLibrarySearchService,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private designationsApi: DesignationsApi
  ) {}

  createAdapter() {
    const adapter = new AssemblyLibrarySearchAdapter(
      this.assemblyLibrarySearchService,
      this.toastService,
      this.translocoService
    );
    return adapter;
  }

  createDesignationsAdapter() {
    const adapter = new DesignationsSearchAdapter(
      this.assemblyLibrarySearchService,
      this.toastService,
      this.translocoService,
      this.designationsApi
    );
    return adapter;
  }
}
