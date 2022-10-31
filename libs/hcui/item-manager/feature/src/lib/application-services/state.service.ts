import { Observable } from 'rxjs';
import { CompanySettings, ContentProvider } from '@hcworkspace/data-models/estimate-models';

export abstract class StateService {
  abstract userId$: Observable<string>;
  abstract favoriteItemsContentProviders$: Observable<ContentProvider[]>;
  abstract companySettings$: Observable<CompanySettings>;
  abstract importFavourites$: Observable<boolean>;
  abstract priceAndLaborUnitFeatureEnabled$: Observable<boolean>;
  abstract clearSelectedEstimate();
  abstract improveFavoritesFeatureEnabled$: Observable<boolean>;
  abstract assembliesContentProviders$: Observable<ContentProvider[]>;
  abstract improveIndustrySelectionEnabled$: Observable<boolean>;
  abstract customerId$: Observable<string>;
  abstract accessCraftTableEnabled$: Observable<boolean>;

}
