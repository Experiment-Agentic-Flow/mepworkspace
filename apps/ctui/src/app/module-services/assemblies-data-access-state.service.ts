import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/assemblies/data-access';
import { Injectable } from '@angular/core';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItem, DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { map } from 'rxjs/operators';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';

@Injectable({ providedIn: 'root' })
export class AssembliesDataAccessStateService extends StateService {
  constructor(private discoverySearchService: DiscoverySearchService) {
    super();
  }

  getItemsDetails(itemIds: string[]): Observable<DiscoveryItem[]> {
    return this.discoverySearchService
      .getItemsDetails(itemIds)
      .pipe(map((items) => items.map((discoveryItemResponse) => this.mapTopazResponse(discoveryItemResponse))));
  }

  private mapTopazResponse(discoveryItemResponse: DiscoveryItemResponse) {
    return discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, false);
  }
}
