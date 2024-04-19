import { Injectable } from '@angular/core';
import { NextTakeoff, SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import { ActiveCanvasService } from '../framework/+state/active.canvas.service';

/**
 * Implements the `SharedGraphicalTakeoffApi` interface that provides access to shared graphical takeoff related state
 * and operations.
 *
 * IMPORTANT: This class is responsible for satisfying the `SharedGraphicalTakeoffApi`. It is not intended to be used
 * directly. Consumers should instead inject the `SharedGraphicalTakeoffApi` abstract class.
 */
@Injectable({
  providedIn: 'root',
})
export class SharedGraphicalTakeoffApiService implements SharedGraphicalTakeoffApi {
  nextTakeoff$ = this.activeCanvasService.nextTakeoff$;
  get nextTakeoff() {
    return this.activeCanvasService.nextTakeoff;
  }

  constructor(
    private activeCanvasService: ActiveCanvasService,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {}

  setNextTakeoff(nextTakeoff: NextTakeoff): void {
    this.activeCanvasService.setNextTakeoff(nextTakeoff);
  }

  clearNextTakeoff(): void {
    this.activeCanvasService.clearNextTakeoff();
  }

  selectAnnotationsByTakeoffIds(takeoffIds: string[], isExternal: boolean = false): void {
    this.sharedGraphicalTakeoffFacade.selectAnnotationsByTakeoffIds(takeoffIds, isExternal);
  }

  selectAnnotationsByGroupIds(groupIds: string[], isExternal: boolean = false): void {
    this.sharedGraphicalTakeoffFacade.selectAnnotationsByGroupIds(groupIds, isExternal);
  }
  
  activateAutoRenameDrawingTool(): void {
    this.sharedGraphicalTakeoffFacade.activateAutoRenameDrawingTool();
  }

  resetActiveTool(): void {
    this.sharedGraphicalTakeoffFacade.resetActiveTool();
  }
}
