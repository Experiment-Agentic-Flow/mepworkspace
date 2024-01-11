import { Observable } from 'rxjs';

export abstract class StateService {
  abstract customerName$: Observable<string>;
  abstract hvacIndustryEnabled$: Observable<boolean>;
}
