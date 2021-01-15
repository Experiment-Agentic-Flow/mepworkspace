import { Injectable } from '@angular/core';
import { Drawing, DrawingsFacade, Scale } from '@hcworkspace/hcui/drawings/data-access';
import { TakeoffFacade } from '@hcworkspace/hcui/takeoff/data-access';
import { Observable } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/graphical-takeoff/feature';
import {
  AuditTrailRecord, CanvasCommand,
  PhysicalDrawing, TakeoffViewModel,
} from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'root' })
export class GraphicalTakeoffStateService extends StateService {
  physicalDrawings$: Observable<PhysicalDrawing[]>;
  selectedPhysicalDrawingId$: Observable<string>;
  activeDrawingScale$: Observable<Scale>;
  auditTrail$ : Observable<AuditTrailRecord[]>;
  allTakeoffs$: Observable<TakeoffViewModel[]>;
  runActive$:  Observable<boolean>;
  allScales$: Observable<Scale[]>
  allTakeoff$: any;
  selectedDrawing$: any;
  allDrawings$: Observable<Drawing[]>;
  canvasMetrics$: any;
  selectedEstimateId$: Observable<string>;

  selectDrawingScale = (scaleId: string) => this.drawingsFacade.selectDrawingScale(scaleId);
  addCanvasCommand = (command: CanvasCommand) => this.takeoffFacade.addCanvasCommand(command);
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);
  loadAll = (drawingId: string) => this.takeoffFacade.loadAll(drawingId);
  unloadTakeoff = () => this.takeoffFacade.unloadTakeoff();


  constructor(
    private estimatesFacade: EstimatesFacade,
    private drawingsFacade: DrawingsFacade,
    private takeoffFacade: TakeoffFacade
  ) {
    super();

    this.activeDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
    this.allScales$ = this.drawingsFacade.allScales$
    this.selectedDrawing$ =this.drawingsFacade.selectedDrawing$
    this.allDrawings$ = this.drawingsFacade.allDrawings$;

    this.auditTrail$ = this.takeoffFacade.auditTrail$;
    this.allTakeoffs$ = this.takeoffFacade.allTakeoff$;
    this.runActive$ = this.takeoffFacade.runActive$
    this.canvasMetrics$ = this.takeoffFacade.canvasMetrics$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;

  }

  public setScale(scale, activeDrawing): void {
    if (scale && activeDrawing) {
      this.drawingsFacade.editDrawingScale(activeDrawing?.id, scale.id, activeDrawing?.scaleId);
    }
  }
}
