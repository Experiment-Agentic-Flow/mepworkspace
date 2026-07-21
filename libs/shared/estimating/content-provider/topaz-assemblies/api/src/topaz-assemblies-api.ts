import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { Observable } from 'rxjs';

/**
 * `TopazAssembliesApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class TopazAssembliesApi {
  abstract getSearchConfig(provider: TopazAssembliesProvider): Observable<ContentSearchProviderConfig>;
}
