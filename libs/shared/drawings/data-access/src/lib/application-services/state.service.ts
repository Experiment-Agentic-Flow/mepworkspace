import { Observable } from 'rxjs';

export abstract class StateService {
  abstract selectedEstimateId$: Observable<string>;
  abstract currentUserId$: Observable<string>;
  abstract authToken$: Observable<string>;
  abstract isometricScale$: Observable<boolean>;
  abstract useTrimbleConversionService$: Observable<boolean>;
  abstract isNoDrawingRequired$: Observable<boolean>;
  abstract loadAnnotationsForDrawing(drawingId: string): Observable<Object>;
}
