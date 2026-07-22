import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

/**
 * `ItemLibraryApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class ItemLibraryApi {
  abstract getSearchConfig(
    region: string,
    laborUnit: LaborUnits,
    sourceFilters: string[]
  ): Observable<ContentSearchProviderConfig>;
}
