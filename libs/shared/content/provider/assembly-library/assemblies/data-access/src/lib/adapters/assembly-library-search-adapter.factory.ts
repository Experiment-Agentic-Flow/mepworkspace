import { Injectable } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SharedContentProviderAssemblyLibraryAssembliesDataAccessModule } from '../shared-content-provider-assembly-library-assemblies-data-access.module';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { AssemblyLibrarySearchAdapter } from './assembly-library-search.adapter';
import { DesignationsSearchAdapter } from './designations-search.adapter';
import { SpecializedAssembliesSearchAdapter } from './specialized-assemblies-search.adapter';
import { TranslocoService } from '@jsverse/transloco';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TrimbleAssemblySearchAdapter } from './trimble-assembly-search.adapter';

@Injectable({ providedIn: SharedContentProviderAssemblyLibraryAssembliesDataAccessModule })
export class AssemblyLibrarySearchAdapterFactory {
  constructor(
    private assemblyLibrarySearchService: AssemblyLibrarySearchService,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private estimatesApi: EstimatesApi
  ) {}

  createAdapter(orderBy?: string) {
    const adapter = new AssemblyLibrarySearchAdapter(
      this.assemblyLibrarySearchService,
      this.toastService,
      this.translocoService,
      orderBy
    );
    return adapter;
  }

  createDesignationsAdapter(orderBy?: string) {
    const adapter = new DesignationsSearchAdapter(
      this.assemblyLibrarySearchService,
      this.toastService,
      this.translocoService,
      this.estimatesApi,
      orderBy
    );
    return adapter;
  }

  createTrimbleAssemblyAdapter(region: string, orderBy?: string) {
    const adapter = new TrimbleAssemblySearchAdapter(
      this.assemblyLibrarySearchService,
      this.toastService,
      this.translocoService,
      region,
      orderBy
    );
    return adapter;
  }

  createSpecializedAssemblyAdapter(orderBy?: string) {
    const adapter = new SpecializedAssembliesSearchAdapter(
      this.assemblyLibrarySearchService,
      this.toastService,
      this.translocoService,
      orderBy
    );
    return adapter;
  }
}
