import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';

export abstract class TakeoffFavoritesFeatureStateServiceInterface {
  abstract isFavoritesNewUXEnabled$: Observable<boolean>;
  abstract searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
}