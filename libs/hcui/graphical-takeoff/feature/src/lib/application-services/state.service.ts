import {Drawing, Scale} from '@hcworkspace/hcui/drawings/data-access';
import { Observable } from "rxjs";
import { AuditTrailRecord, CanvasCommand, TakeoffViewModel } from "@hcworkspace/data-models/estimate-models";

export abstract class StateService {
  abstract activeDrawingScale$: Observable<Scale>;
  abstract auditTrail$ : Observable<AuditTrailRecord[]>;
  abstract allTakeoffs$: Observable<TakeoffViewModel[]>;
  abstract runActive$: Observable<boolean>;
  abstract allScales$: Observable<Scale[]>
  abstract allTakeoff$: any;
  abstract selectedDrawing$: any;
  abstract allDrawings$: Observable<Drawing[]>;
  abstract canvasMetrics$: any;
  abstract setScale(scale, activeDrawing): void;
  abstract selectDrawingScale(scaleId: string);
  abstract addCanvasCommand(command: CanvasCommand);
  abstract selectedEstimateId$: Observable<string>;
  abstract selectDrawing(drawing: any): any;
  abstract loadAll(selectedDrawingId: any): any;
  abstract unloadTakeoff();
}
