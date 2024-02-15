import { Observable } from 'rxjs';

export abstract class StateService {
  abstract userId$: Observable<string>;
  abstract selectedEstimateId$: Observable<string>;
  abstract isDeleteTakeoffSuccessfully$: Observable<boolean>;
  abstract deleteErrorInformation$: Observable<{ errorMessage?: string }>;
}
