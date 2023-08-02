import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';

export abstract class TakeoffAssembliesFeatureStateServiceInterface {
  abstract searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  abstract currency$: Observable<string>;
  abstract selectedEstimateId$: Observable<string>;
  abstract librarySearchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  abstract favoritesSearchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
}
