import { Injectable } from '@angular/core';
import {
  DiscoverySearchAdapterFactory,
  DiscoverySearchService,
} from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryPropertyFilter } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { TrimbleLibrarySearchAdapter } from '@hcworkspace/shared/estimating/content-provider/trimble-library/feature';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Injectable({ providedIn: 'root' })
export class TrimbleLibrarySearchAdapterFactory extends DiscoverySearchAdapterFactory {
  constructor(
    discoverySearchService: DiscoverySearchService,
    toastService: MepToastService,
    private trimbleContentExplorerApi: TrimbleContentExplorerApi
  ) {
    super(discoverySearchService, toastService);
  }

  createTrimbleLibrarySearchAdapter(
    providerFilters: Array<DiscoveryPropertyFilter>,
    resultFilterCategories: Array<{ filterProperty: string; filterHeading: string }> = [],
    laborUnits = LaborUnits.TrimbleLabor
  ) {
    const baseAdapter = this.createAdapter(providerFilters, resultFilterCategories, laborUnits);

    return new TrimbleLibrarySearchAdapter(this.trimbleContentExplorerApi, baseAdapter);
  }
}
