import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Observable } from 'rxjs';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { WbsNode } from '@hcworkspace/hcui/wbs/data-access';

export abstract class StateService {
  abstract contentProviders$: Observable<ContentProviderConfig[]>;
  abstract currencySymbol$: Observable<string>;
  abstract selectedEstimateId$: Observable<string>;
  abstract region$: Observable<ContentViewType>;
  abstract accessToken$: Observable<string>;
  abstract contentViewType$: Observable<ContentViewType>;
  abstract isEUContent$: Observable<boolean>;
  abstract companyIndustry$: Observable<DiscriminatorIndustry>;
  abstract isSwissRegion$: Observable<boolean>;
  abstract featureWBS$: Observable<boolean>;
  abstract customerWbsNodes$: Observable<WbsNode[]>;
  abstract isItemAdded$: Observable<boolean>;
  abstract addEstimateLineItem(estimateItem: EstimateLineItem);
}
