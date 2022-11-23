import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { Injectable } from '@angular/core';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItemViewModel } from '@hcworkspace/shared/content/provider/topaz/discovery/model';

@Injectable({ providedIn: 'root' })
export class AssembliesDataAccessStateService extends StateService {
  constructor(private discoverySearchService: DiscoverySearchService) {
    super();
  }

  getItemsDetails(itemIds: string[]): Observable<DiscoveryItemViewModel[]> {
    return this.discoverySearchService.getMultipleItemsDetails(itemIds);
  }
}
