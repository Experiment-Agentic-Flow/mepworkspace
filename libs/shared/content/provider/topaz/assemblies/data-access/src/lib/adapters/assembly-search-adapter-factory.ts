import { Injectable } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { AssemblyPropertyFilter } from '@hcworkspace/shared/content/provider/topaz/assemblies/model';
import { AssemblySearchService } from '../services/assembly-search.service';
import { SharedContentProviderTopazAssembliesDataAccessModule } from '../shared-content-provider-topaz-assemblies-data-access.module';
import { AssemblySearchAdapter } from './assembly-search.adapter';

@Injectable({ providedIn: SharedContentProviderTopazAssembliesDataAccessModule })
export class AssemblySearchAdapterFactory {
  constructor(private assemblySearchService: AssemblySearchService, private toastService: MepToastService) {}

  createAdapter(contentFilters: Array<AssemblyPropertyFilter>, categorySearchEnabled = true) {
    const adapter = new AssemblySearchAdapter(this.assemblySearchService, this.toastService, contentFilters);
    adapter.filterCategoriesSupported = categorySearchEnabled;
    return adapter;
  }
}
