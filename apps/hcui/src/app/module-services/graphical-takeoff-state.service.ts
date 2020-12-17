import { CanvasCommand } from '@hcworkspace/data-models/estimate-models';
import { DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { GraphicalTakeoffStateServiceInterface } from '@hcworkspace/hcui/graphical-takeoff/feature';

import { TakeoffFacade } from '@hcworkspace/hcui/takeoff/data-access';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class GraphicalTakeoffStateService extends GraphicalTakeoffStateServiceInterface {
  activeDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
  auditTrail$ = this.takeoffFacade.auditTrail$;
  allTakeoffs$ = this.takeoffFacade.allTakeoff$;
  runActive$ = this.takeoffFacade.runActive$;
  allScales$ = this.drawingsFacade.allScales$;

  selectDrawingScale = (scaleId: string) => this.drawingsFacade.selectDrawingScale(scaleId);
  addCanvasCommand = (command: CanvasCommand) => this.takeoffFacade.addCanvasCommand(command);

  constructor( public takeoffFacade: TakeoffFacade,
               public drawingsFacade: DrawingsFacade) {
    super();
  }
}
