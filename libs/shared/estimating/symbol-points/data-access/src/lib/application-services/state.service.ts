import { Observable } from 'rxjs';

export abstract class StateService {
  abstract enableCustomSymbolPointsFeature$: Observable<boolean>;
}
