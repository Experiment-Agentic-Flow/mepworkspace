import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract selectedEstimateId$: Observable<string>;
  abstract currentUserId$: Observable<string>;
  abstract sessionToken$: Observable<SessionToken>;
  abstract isometricScale$: Observable<boolean>;
  abstract isNoDrawingRequired$: Observable<boolean>;
  abstract validAuthentication$: Observable<boolean>;
  abstract loadAnnotationsForDrawing(drawingId: string): Observable<Object>;
}
