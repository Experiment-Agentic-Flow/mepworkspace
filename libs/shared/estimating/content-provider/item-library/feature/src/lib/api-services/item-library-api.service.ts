import { Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { Observable } from 'rxjs';
import { ItemLibraryApi } from '@hcworkspace/shared/estimating/content-provider/item-library/api';
import { ItemLibrarySearchConfigFactory } from '../search-config/item-library-search-config.factory';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

/**
 * `ItemLibraryApiService`
 * Implements the ItemLibraryApi interface that provides access to license related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the ItemLibraryApi. It is not intended to be used directly.
 * Consumers should instead inject the ItemLibraryApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class ItemLibraryApiService implements ItemLibraryApi {
  constructor(private itemLibrarySearchConfigFactory: ItemLibrarySearchConfigFactory) {}

 getSearchConfig(
    region: string = '',laborUnit: LaborUnits = LaborUnits.TrimbleLabor, sourceFilters: string[] = []): Observable<ContentSearchProviderConfig> {
    return this.itemLibrarySearchConfigFactory.getSearchConfig(region, laborUnit, sourceFilters);
  }
}