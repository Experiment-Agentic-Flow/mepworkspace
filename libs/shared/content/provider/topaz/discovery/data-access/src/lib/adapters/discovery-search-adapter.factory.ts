import { Injectable } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { DiscoverySearchService } from '../services/discovery-search.service';
import { DiscoveryPropertyFilter } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { DiscoverySearchAdapter } from './discovery-search.adapter';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from '../shared-content-provider-topaz-discovery-data-access.module';

@Injectable({ providedIn: SharedContentProviderTopazDiscoveryDataAccessModule })
export class DiscoverySearchAdapterFactory {
  constructor(private discoverySearchService: DiscoverySearchService, private toastService: MepToastService) {}
  
  createAdapter(contentFilters: Array<DiscoveryPropertyFilter>, categorySearchEnabled = true) {
    const adapter = new DiscoverySearchAdapter(this.discoverySearchService, this.toastService, contentFilters);
    adapter.filterCategoriesSupported = categorySearchEnabled;
    return adapter;
  }
}
