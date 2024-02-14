import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';

export abstract class TakeoffRecommendedFeatureStateServiceInterface {  
  abstract searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
}