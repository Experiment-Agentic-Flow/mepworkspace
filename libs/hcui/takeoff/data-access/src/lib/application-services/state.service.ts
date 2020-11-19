import { Observable } from 'rxjs';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { TakeoffPartView } from '@hcworkspace/hcui/picklist/data-access';

export abstract class StateService {
  abstract isUkLicense$: Observable<boolean>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract isEUContent$: Observable<boolean>;
  abstract isCHLicense$: Observable<boolean>;
  abstract contentProviders$: Observable<ContentProviderConfig[]>;
  abstract customItem$: Observable<TakeoffPartView>;
  abstract hideSystems$: Observable<boolean>;
  abstract customItem$: Observable<TakeoffPartView>;
}
