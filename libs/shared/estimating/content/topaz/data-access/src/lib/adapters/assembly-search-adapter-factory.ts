import { Injectable } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { AssemblyPropertyFilter } from '@hcworkspace/shared/estimating/content/topaz/model';
import { AssemblySearchService } from '../services/assembly-search.service';
import { SharedEstimatingContentTopazDataAccessModule } from '@hcworkspace/shared/estimating/content/topaz/data-access';
import { AssemblySearchAdapter } from './assembly-search.adapter';

@Injectable({ providedIn: SharedEstimatingContentTopazDataAccessModule })
export class AssemblySearchAdapterFactory {
  constructor(
    private assemblySearchService: AssemblySearchService,
    private toastService: MepToastService
  ) {}

  createAdapter(contentFilters: Array<AssemblyPropertyFilter>) {
    const adapter = new AssemblySearchAdapter(this.assemblySearchService, this.toastService, contentFilters);
    return adapter;
  }
}
