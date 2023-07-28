import { Observable } from 'rxjs';

export abstract class ModelsStateService {
  abstract selectedEstimateId$: Observable<string>;
  abstract selectedProjectId$: Observable<string>;
  abstract customerId$: Observable<string>;
}
