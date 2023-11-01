import { Observable } from 'rxjs';

import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';

export abstract class StateService {
  abstract drawingImages$: Observable<DrawingImage[]>;
  abstract estimateId$: Observable<string>;
  abstract checkDrawingNameExistence(estimateId: string, drawingName: string): Observable<boolean>;
}
