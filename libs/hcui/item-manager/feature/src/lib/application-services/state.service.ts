import { Observable } from 'rxjs';
import { ContentProvider, DiscriminatorIndustry, FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';

export abstract class StateService {
  abstract isEUContent$: Observable<boolean>;
  abstract companyIndustry$: Observable<DiscriminatorIndustry>;
  abstract isSwissRegion$: Observable<boolean>;
  abstract favoriteItemsContentProviders$: Observable<ContentProvider[]>;
  abstract featureTakeoffListMgmt$: Observable<boolean>;
}
