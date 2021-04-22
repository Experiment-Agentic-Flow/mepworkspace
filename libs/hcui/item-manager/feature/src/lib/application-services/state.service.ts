import { Observable } from 'rxjs';
import { DiscriminatorIndustry, FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';

export abstract class StateService {
  abstract isEUContent$: Observable<boolean>;
  abstract companyIndustry$: Observable<DiscriminatorIndustry>;
  abstract isSwissRegion$: Observable<boolean>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract contentViewType$: Observable<ContentViewType>;
  abstract currencySymbol$: Observable<string>;
}
