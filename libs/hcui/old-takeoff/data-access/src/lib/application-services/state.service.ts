import { Observable } from 'rxjs';
import { ContentProvider, FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { TakeoffPartView } from '@hcworkspace/hcui/picklist/data-access';

export abstract class StateService {
  abstract contentProviders$: Observable<ContentProvider[]>;
  abstract customItem$: Observable<TakeoffPartView>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract featureNewApplicationNavigation$: Observable<boolean>;
  abstract hideSystems$: Observable<boolean>;
  abstract isCHLicense$: Observable<boolean>;
  abstract isEUContent$: Observable<boolean>;
  abstract isUkLicense$: Observable<boolean>;
}
