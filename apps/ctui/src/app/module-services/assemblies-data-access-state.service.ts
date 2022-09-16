import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/assemblies/data-access';
import { DiscoveryItemViewModel } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { Injectable } from '@angular/core';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';

@Injectable({ providedIn: 'root' })
export class AssembliesDataAccessStateService extends StateService {
  constructor(private discoverySearchService: DiscoverySearchService) {
    super();
  }

  getMultipleItemsDetails(itemIds: string[]): Observable<DiscoveryItemViewModel[]> {
    return this.discoverySearchService.getMultipleItemsDetails(itemIds);
  }
}
