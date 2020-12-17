import { AuditTrailRecord, CanvasCommand, TakeoffViewModel } from '@hcworkspace/data-models/estimate-models';
import { Scale } from '@hcworkspace/hcui/drawings/data-access';
import { Observable } from 'rxjs';

export abstract class GraphicalTakeoffStateServiceInterface {
  abstract activeDrawingScale$: Observable<Scale>;
  abstract auditTrail$ : Observable<AuditTrailRecord[]>;
  abstract allTakeoffs$: Observable<TakeoffViewModel[]>;
  abstract runActive$:  Observable<boolean>;
  abstract allScales$: Observable<Scale[]>;

  abstract selectDrawingScale(scaleId: string);
  abstract addCanvasCommand(command: CanvasCommand);
}