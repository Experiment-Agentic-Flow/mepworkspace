import { Observable } from 'rxjs';
import { CompanySettings, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';

export abstract class StateService {
  abstract userId$: Observable<string>;
  abstract contentViewType$: Observable<ContentViewType>;
  abstract favoriteItemsContentProviders$: Observable<ContentProvider[]>;
  abstract featureFavoriteListMgmt$: Observable<boolean>;
  abstract companySettings$: Observable<CompanySettings>;
  abstract importFavourites$: Observable<boolean>;
  abstract featureNewApplicationNavigation$: Observable<boolean>;
  abstract currencySymbol$: Observable<string>;
  abstract clearSelectedEstimate();
}
