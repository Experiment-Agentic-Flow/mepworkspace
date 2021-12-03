import { Observable } from 'rxjs';

export abstract class ProjectsStateService {
  abstract accessToken$: Observable<string>;
}
