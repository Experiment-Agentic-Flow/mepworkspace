import { Injectable } from '@angular/core';
import { DiscoverySearchService } from '@hcworkspace/shared/estimating/content/topaz/data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/estimating/content/topaz/model';
import { StateService as StateServiceOld } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';

import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AssembliesDataAccessStateServiceOld extends StateServiceOld {
  constructor(private discoverySearchService: DiscoverySearchService) {
    super();
  }

  getItemsDetails(itemIds: string[]): Observable<DiscoveryItemResponse[]> {
    return this.discoverySearchService.getMultipleItemsDetails(itemIds);
  }
}
