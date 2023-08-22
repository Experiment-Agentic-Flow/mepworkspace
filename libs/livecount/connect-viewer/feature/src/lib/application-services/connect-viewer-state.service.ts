import { Observable } from 'rxjs';

export abstract class ConnectViewerStateService {
  abstract accessToken$: Observable<string>;
  abstract selectedProjectId$: Observable<string>;
}
