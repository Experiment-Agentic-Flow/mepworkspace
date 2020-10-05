import { Observable } from 'rxjs';

export abstract class StateService {
  abstract getFeatureFlag(featureFlagName): Observable<boolean>;
  abstract checkHideSystems(): Observable<boolean>;
}
