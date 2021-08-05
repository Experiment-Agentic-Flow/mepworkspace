import { Observable } from 'rxjs';
import { CompanySettings, ContentProvider } from '@hcworkspace/data-models/estimate-models';

export abstract class StateService {
  abstract userId$: Observable<string>;
  abstract favoriteItemsContentProviders$: Observable<ContentProvider[]>;
  abstract featureFavoriteListMgmt$: Observable<boolean>;
  abstract companySettings$: Observable<CompanySettings>;
  abstract importFavourites$: Observable<boolean>;
  abstract featureNewApplicationNavigation$: Observable<boolean>;
  abstract clearSelectedEstimate();
}
