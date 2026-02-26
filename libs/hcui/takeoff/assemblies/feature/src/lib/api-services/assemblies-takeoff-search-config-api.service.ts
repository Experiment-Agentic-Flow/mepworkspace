import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AssembliesTakeoffSearchConfigApi } from '@hcworkspace/hcui/takeoff/assemblies/api';
import { AssembliesTakeoffSearchConfigFactoryService } from '../services/assemblies-takeoff-search-config-factory.service';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';

/**
 * `AssembliesTakeoffSearchConfigApiService`
 * Implements the AssembliesTakeoffSearchConfigApi interface that provides access to estimate takeoff feature lib services for assemblies search configuration.
 */
@Injectable({
  providedIn: 'root',
})
export class AssembliesTakeoffSearchConfigApiService implements AssembliesTakeoffSearchConfigApi {
  constructor(
    private assembliesTakeoffSearchConfig: AssembliesTakeoffSearchConfigFactoryService,
  ) { }

    get searchProviderConfigs$(): Observable<ContentSearchProviderConfig[]> {
        return this.assembliesTakeoffSearchConfig.searchProviderConfigs$;
    }
}
