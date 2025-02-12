import { Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { Observable } from 'rxjs';
import { TopazAssembliesSearchConfigFactory } from '../search-config/topaz-assemblies-search-config.factory';
import { TopazAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/api';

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
export class TopazAssembliesApiService implements TopazAssembliesApi {
  constructor(private topazAssembliesSearchConfigFactory: TopazAssembliesSearchConfigFactory) {}

  getSearchConfig(provider: TopazAssembliesProvider): Observable<ContentSearchProviderConfig> {
    return this.topazAssembliesSearchConfigFactory.getSearchConfig(provider);
  }
}