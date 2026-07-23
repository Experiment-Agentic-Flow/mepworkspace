import { Region } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';

/**
 * `FavoriteListsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class FavoriteListsApi {
  abstract getSearchConfig(region: Region, sourceFilters: string[]): Observable<ContentSearchProviderConfig>;
}
