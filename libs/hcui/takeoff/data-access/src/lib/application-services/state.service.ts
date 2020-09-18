import { Observable } from 'rxjs';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { TakeoffPartView } from '@hcworkspace/hcui/picklist/data-access';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';

export abstract class StateService {
  abstract isUkLicense$: Observable<boolean>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract isEUContent$: Observable<boolean>;
  abstract isCHLicense$: Observable<boolean>;
  abstract contentProvider$: Observable<ContentProviderConfig>;
  abstract isCountLengthEnabled$: Observable<boolean>;
  abstract isHideSystems$: Observable<boolean>;
  abstract customItem$: Observable<TakeoffPartView>;
  abstract hideSystems$: Observable<boolean>;
}
