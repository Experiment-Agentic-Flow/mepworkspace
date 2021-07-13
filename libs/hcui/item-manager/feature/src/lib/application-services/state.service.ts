import { Observable } from 'rxjs';
import { CompanySettings, ContentProvider, DiscriminatorIndustry, FeatureToggleData } from '@hcworkspace/data-models/estimate-models';

export abstract class StateService {
  abstract isEUContent$: Observable<boolean>;
  abstract companyIndustry$: Observable<DiscriminatorIndustry>;
  abstract isSwissRegion$: Observable<boolean>;
  abstract favoriteItemsContentProviders$: Observable<ContentProvider[]>;
  abstract featureFavoriteListMgmt$: Observable<boolean>;
  abstract companySettings$: Observable<CompanySettings>;
  abstract importFavourites$: Observable<boolean>;
  abstract featureNewApplicationNavigation$: Observable<boolean>;
  abstract clearSelectedEstimate();
}
