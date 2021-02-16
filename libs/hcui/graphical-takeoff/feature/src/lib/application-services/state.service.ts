import {Drawing, Scale} from '@hcworkspace/hcui/drawings/data-access';
import { Observable } from "rxjs";
import { AuditTrailRecord, CanvasCommand, TakeoffViewModel, CanvasObject, RunIncludes, } from "@hcworkspace/data-models/estimate-models";
import { ContentProvider } from '@hcworkspace/hcui/content-providers/feature';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';

export abstract class StateService {
  abstract accessToken$: Observable<string>;
  abstract activeDrawingScale$: Observable<Scale>;
  abstract auditTrail$ : Observable<AuditTrailRecord[]>;
  abstract allTakeoffs$: Observable<TakeoffViewModel[]>;
  abstract runActive$: Observable<boolean>;
  abstract allScales$: Observable<Scale[]>
  abstract allTakeoff$: any;
  abstract selectedDrawing$: any;
  abstract allDrawings$: Observable<Drawing[]>;
  abstract canvasMetrics$: any;
  abstract userId$: Observable<string>;
  abstract clearSession();
  abstract convertDrawing(convertId: string, filename: string, estimateId, userId: string);
  abstract setScale(scale, activeDrawing): void;
  abstract selectDrawingScale(scaleId: string);
  abstract addCanvasCommand(command: CanvasCommand);
  abstract canDeleteDrawing(id: string): Observable<boolean>;
  abstract selectedEstimateId$: Observable<string>;
  abstract selectDrawing(drawing: any): any;
  abstract saveCalibratedDrawingScale(calibratedScale: Scale);
  abstract editDrawingScale(drawingId: string, newScale: Scale, oldScaleId: string);
  abstract loadAll(selectedDrawingId: any): any;
  abstract unloadTakeoff();
  abstract contentProviders$: Observable<ContentProvider[]>
  abstract convertingDrawings$: Observable<Drawing[]>;
  abstract contentViewType$: Observable<ContentViewType>;
  abstract currencySymbol$: Observable<string>;

  //************************
  abstract canvasCommands$:  Observable<CanvasCommand[]>;
  abstract activeCommand$: Observable<CanvasCommand>;
  abstract runValid$: Observable<boolean>;
  abstract saveTakeoff(takeoffModel: TakeoffViewModel, counts: any);
  abstract clearCanvasCommand(id: string);
  abstract updateRun(options: AuditTrailRecord, canvasMetrics: CanvasObject[], isUkLicense: boolean);
  abstract updateNewRunQuantity(quantity: number, isUkLicense: boolean);
  abstract endNewRun(autoRun: boolean, includes?: RunIncludes);
  abstract runCancelled();
  abstract deleteTakeoff(drawingId: string, deleteId: any);
  abstract createAnnotationGroup(payload: any);
  abstract updateCurrentAnnotationGroup(shapes: CanvasObject[]);
  abstract currentLineItemQuantity$: Observable<number>;
}
