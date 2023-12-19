import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';

export abstract class TakeoffAssembliesFeatureStateServiceInterface {
  abstract currency$: Observable<string>;
  abstract favoritesSearchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  abstract librarySearchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  abstract searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  abstract selectedEstimateId$: Observable<string>;
  abstract featureSaveEditedAssembly$: Observable<boolean>;
  abstract customerWbsNodes$: Observable<WbsNode[]>;
  abstract isFavoritesNewUXEnabled$: Observable<boolean>;
  abstract recommendedProductsEnabled$: Observable<boolean>;
}
