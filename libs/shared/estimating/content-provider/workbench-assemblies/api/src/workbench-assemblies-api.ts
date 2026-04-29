import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';

/**
 * `WorkbenchAssembliesApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class WorkbenchAssembliesApi {
  abstract getSearchConfig(): Observable<ContentSearchProviderConfig>;
  abstract getDesignationsSearchConfig(): Observable<ContentSearchProviderConfig>;
  abstract getSpecializedAssembliesSearchConfig(): Observable<ContentSearchProviderConfig>;
}
