import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Observable } from 'rxjs';

export abstract class TakeoffAssembliesFeatureStateServiceInterface {
  abstract searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  abstract currency$: Observable<string>;
  abstract librarySearchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  abstract favoritesContentProviders$: Observable<ContentProvider[]>;
}
