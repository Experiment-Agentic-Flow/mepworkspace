import { Observable } from 'rxjs';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { TakeoffPartView } from '@hcworkspace/hcui/picklist/data-access';

export abstract class StateService {
  abstract isUkLicense$: Observable<boolean>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract isEUContent$: Observable<boolean>;
  abstract isCHLicense$: Observable<boolean>;
  abstract showCountLengthColumn$: Observable<boolean>;
  abstract customItem$: Observable<TakeoffPartView>;
}
