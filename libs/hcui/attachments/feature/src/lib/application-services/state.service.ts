import { ProjectResponse } from '@hcworkspace/shared/projects/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract accessToken$: Observable<string>;
  abstract connectProject$: Observable<ProjectResponse>;

  abstract clearSelectedEstimate();
}
