import { Observable } from 'rxjs';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';

export abstract class StateService {  
  abstract featureFlagData$: Observable<FeatureToggleData>;
}
