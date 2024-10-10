import { Injectable } from '@angular/core';
import { CountTakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { Count, ResultsToDraw, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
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
  nextTakeoff$ = this.sharedGraphicalTakeoffFacade.nextTakeoff$;
  get nextTakeoff() {
    return this.sharedGraphicalTakeoffFacade.nextTakeoff;
  }

  takeoffQtyOrLinkChanged$ = this.sharedGraphicalTakeoffFacade.takeoffQtyOrLinkChanged$;

  activeTool$ = this.activeCanvasService.activeTool$;

  loadedDrawingId$ = this.sharedGraphicalTakeoffFacade.loadedDrawingId$;

  isMigratingCompanyStylesInProgress$ = this.sharedGraphicalTakeoffFacade.isMigratingCompanyStylesInProgress$;

  takeoffEditingDisabled = this.sharedGraphicalTakeoffFacade.takeoffEditingDisabled;

  isInitializedCanvasManager$ = this.sharedGraphicalTakeoffFacade.isInitializedCanvasManager$;
  isInitializedCanvasManager = this.sharedGraphicalTakeoffFacade.isInitializedCanvasManager;

  constructor(
    private activeCanvasService: ActiveCanvasService,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {}

  setNextTakeoff(nextTakeoff: NextTakeoff): void {
    this.activeCanvasService.setNextTakeoff(nextTakeoff);
  }

  clearNextTakeoff(): void {
    this.sharedGraphicalTakeoffFacade.clearNextTakeoff();
  }

  selectAnnotationsByTakeoffIds(takeoffIds: string[], isExternal: boolean = false): void {
    this.sharedGraphicalTakeoffFacade.selectAnnotationsByTakeoffIds(takeoffIds, isExternal);
  }

  selectAnnotationsByGroupIds(groupIds: string[], isExternal: boolean = false): void {
    this.sharedGraphicalTakeoffFacade.selectAnnotationsByGroupIds(groupIds, isExternal);
  }

  drawSearchResults(resultsToDraw: ResultsToDraw): void {
    this.sharedGraphicalTakeoffFacade.drawSearchResults(resultsToDraw);
  }

  getExistingCounts(countableAnnotations: CountTakeoffAnnotation[]): Promise<Count[]> {
    return this.sharedGraphicalTakeoffFacade.getExistingCounts(countableAnnotations);
  }

  activateAutoRenameDrawingTool(): void {
    this.sharedGraphicalTakeoffFacade.activateAutoRenameDrawingTool();
  }

  activateAutoCountTool(secondarySearchArea?: SecondarySearchArea): void {
    this.sharedGraphicalTakeoffFacade.activateAutoCountTool(secondarySearchArea);
  }

  activateAutoCountMissedSymbolsTool(): void {
    this.sharedGraphicalTakeoffFacade.activateAutoCountMissedSymbolsTool();
  }

  cancelRun(isExternal: boolean): void {
    this.sharedGraphicalTakeoffFacade.cancelRun(isExternal);
  }

  resetActiveTool(): void {
    this.sharedGraphicalTakeoffFacade.resetActiveTool();
  }

  disableTakeoffEditing(disable: boolean): void {
    this.sharedGraphicalTakeoffFacade.disableTakeoffEditing(disable);
  }
}
