import { Injectable } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { DiscoverySearchService } from '../services/discovery-search.service';
import { DiscoveryPropertyFilter } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { DiscoverySearchAdapter } from './discovery-search.adapter';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable({ providedIn: 'root' })
export class DiscoverySearchAdapterFactory {
  constructor(private discoverySearchService: DiscoverySearchService, private toastService: MepToastService) {}

  createAdapter(
    providerFilters: Array<DiscoveryPropertyFilter>,
    resultFilterCategories: Array<{ filterProperty: string; filterHeading: string }> = [],
    laborUnits = LaborUnits.TrimbleLabor
  ) {
    const adapter = new DiscoverySearchAdapter(
      this.discoverySearchService,
      this.toastService,
      providerFilters,
      resultFilterCategories,
      laborUnits
    );
    return adapter;
  }
}
