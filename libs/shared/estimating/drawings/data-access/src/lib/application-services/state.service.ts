import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract selectedEstimateId$: Observable<string>;
  abstract currentUserId$: Observable<string>;
  abstract sessionToken$: Observable<SessionToken>;
  abstract isNoDrawingRequired$: Observable<boolean>;
  abstract validAuthentication$: Observable<boolean>;
  abstract enableAutomateTakeoff$: Observable<boolean>;
  abstract featureDrawingVersioningEnabled$: Observable<boolean>;
  abstract loadAnnotationsForDrawing(drawingId: string): Observable<Object>;
}
