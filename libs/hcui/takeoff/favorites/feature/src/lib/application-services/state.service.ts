import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';

export abstract class TakeoffFavoritesFeatureStateServiceInterface {
  abstract searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
}
