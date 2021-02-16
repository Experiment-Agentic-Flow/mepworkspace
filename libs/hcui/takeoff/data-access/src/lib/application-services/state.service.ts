import { Observable } from 'rxjs';
import { ContentProvider, FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { TakeoffPartView } from '@hcworkspace/hcui/picklist/data-access';

export abstract class StateService {
  abstract isUkLicense$: Observable<boolean>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract isEUContent$: Observable<boolean>;
  abstract isCHLicense$: Observable<boolean>;
  abstract contentProviders$: Observable<ContentProvider[]>;
  abstract customItem$: Observable<TakeoffPartView>;
  abstract hideSystems$: Observable<boolean>;
}
