import { Observable } from 'rxjs';
import { FeatureToggleData } from '../models/featureToggle-model';

export abstract class  MepFeatureApi {
  abstract featureFlagsAcquired$: Observable<boolean>;
  abstract sessionAcquired$: Observable<boolean>; 
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract fetchFeatureFlags();
  
}