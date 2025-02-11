import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';

/**
 * `TrimbleLibraryApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class AssembliesSearchConfigFactoryApi {
  abstract getSearchConfigs(): Observable<ContentSearchProviderConfig[]>;
  contentSearchProvidersConfig$: Observable<ContentSearchProviderConfig[]>;
}
