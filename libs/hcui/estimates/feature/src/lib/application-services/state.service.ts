import { FeatureToggleData, Industry, Region } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract isUkLicense$: Observable<boolean>;
  abstract isCHLicense$: Observable<boolean>;
  abstract featureScheduleItems$: Observable<boolean>;
  abstract featureMCAALabor$: Observable<boolean>;
  abstract isEUContent$: Observable<boolean>;
  abstract hideSystems$: Observable<boolean>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract region$: Observable<Region>;
  abstract industry$: Observable<Industry>;
}
