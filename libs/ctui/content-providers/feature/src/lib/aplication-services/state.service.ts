import { Observable } from 'rxjs';

export abstract class StateService {
  abstract access3DViewer$: Observable<boolean>;
}
