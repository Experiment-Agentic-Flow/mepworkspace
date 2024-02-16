import { Injectable } from '@angular/core';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { StateService as StateServiceOld } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { StateService as StateService } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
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

@Injectable({ providedIn: 'root' })
export class AssembliesDataAccessStateService extends StateService {
  constructor(private discoverySearchService: DiscoverySearchService) {
    super();
  }

  getItemsDetails(itemIds: string[]): Observable<DiscoveryItemResponse[]> {
    return this.discoverySearchService.getMultipleItemsDetails(itemIds);
  }
}

