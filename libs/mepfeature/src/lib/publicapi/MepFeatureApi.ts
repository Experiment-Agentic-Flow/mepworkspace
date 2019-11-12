import { Observable } from 'rxjs';

export abstract class  MepFeatureApi {
  abstract featureFlagsAcquired$: Observable<boolean>;
  abstract sessionAcquired$: Observable<boolean>; 
  abstract fetchFeatureFlags();
  
}