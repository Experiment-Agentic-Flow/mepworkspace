import { Injectable } from '@angular/core';
import { TrimbleLibrarySearchConfigFactory } from '../search-config/trimble-library-search-config.factory';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleLibrarySearchConfigFactoryApi } from '@hcworkspace/shared/estimating/content-provider/trimble-library/api';

/**
 * `TrimbleLibrarySearchConfigFactoryApiService`
 * Implements the TrimbleLibrarySearchConfigFactoryApi interface that provides access to license related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the TrimbleLibrarySearchConfigFactoryApi. It is not intended to be used directly.
 * Consumers should instead inject the TrimbleLibrarySearchConfigFactoryApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class TrimbleLibrarySearchConfigFactoryApiService implements TrimbleLibrarySearchConfigFactoryApi {

    constructor(
      private trimbleLibrarySearchConfigFactory: TrimbleLibrarySearchConfigFactory,
    ) { }
  
    getSearchConfig(provider: TopazComponentProvider, laborUnits: LaborUnits, region: string = '') {
      return this.trimbleLibrarySearchConfigFactory.getSearchConfig(provider, laborUnits, region);
    }
  }
  