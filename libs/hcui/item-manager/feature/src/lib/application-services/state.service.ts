import { Observable } from 'rxjs';
import { CompanySettings, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';

export abstract class StateService {
  abstract userId$: Observable<string>;
  abstract favoriteItemsContentProviders$: Observable<ContentProvider[]>;
  abstract companySettings$: Observable<CompanySettings>;
  abstract importFavourites$: Observable<boolean>;
  abstract clearSelectedEstimate();
  abstract improveFavoritesFeatureEnabled$: Observable<boolean>;
  abstract assembliesContentProviders$: Observable<ContentProvider[]>;
  abstract customerId$: Observable<string>;
  abstract accessCraftTableEnabled$: Observable<boolean>;
  abstract contentViewType$: Observable<ContentViewType>;
  abstract hvacFeatureEnabled$: Observable<boolean>;
}
