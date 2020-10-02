import { Observable } from 'rxjs';

export abstract class StateService {
  abstract findFeatureFlag(featureFlagName): Observable<boolean>;
  abstract checkHideSystems(): Observable<boolean>;
}
