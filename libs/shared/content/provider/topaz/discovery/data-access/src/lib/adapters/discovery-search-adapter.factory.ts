import { Injectable } from '@angular/core';
import { DiscoveryPropertyFilter } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { DiscoverySearchService } from '../services/discovery-search.service';
import { DiscoverySearchAdapter } from './discovery-search.adapter';

@Injectable({ providedIn: 'root' })
export class DiscoverySearchAdapterFactory {
  constructor(
    private discoverySearchService: DiscoverySearchService,
    private toastService: MepToastService
  ) {}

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
