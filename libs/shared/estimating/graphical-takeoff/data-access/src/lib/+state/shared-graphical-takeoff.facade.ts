import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { CountTakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { Count, ResultsToDraw, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import { firstValueFrom, map, withLatestFrom } from 'rxjs';
import { ActiveCanvasService } from '../framework/+state/active.canvas.service';
import * as SharedGraphicalTakeoffActions from './shared-graphical-takeoff.actions';
import { PendingCalibration } from './shared-graphical-takeoff.reducer';
import * as SharedGraphicalTakeoffSelectors from './shared-graphical-takeoff.selectors';

@Injectable({
  providedIn: 'root',
})
export class SharedGraphicalTakeoffFacade {
  constructor(
    private readonly store: Store,
    private readonly actions$: Actions,
    private readonly activeCanvasService: ActiveCanvasService,
    private readonly annotationsApi: AnnotationsApi
  ) {}

  getPendingCalibration$ = this.store.pipe(select(SharedGraphicalTakeoffSelectors.getPendingCalibration));
  pendingCalibration = toSignal(this.getPendingCalibration$);

  openLayerSelector$ = this.actions$.pipe(ofType(SharedGraphicalTakeoffActions.openLayerSelector));
  openStyleSelector$ = this.actions$.pipe(ofType(SharedGraphicalTakeoffActions.openStyleSelector));

  nextTakeoff$ = this.activeCanvasService.nextTakeoff$;
  get nextTakeoff() {
    return this.activeCanvasService.nextTakeoff;
  }

  takeoffQtyOrLinkChanged$ = this.annotationsApi.annotationQtyOrLinkChanged$.pipe(
    withLatestFrom(this.annotationsApi.annotationGroups$),
    map(([annotationQtyOrLinkChanged, annotationGroups]) => {
      const newMultiPageId = this.activeCanvasService.currentMultiPageRunInfo?.isNew
        ? this.activeCanvasService.currentMultiPageRunInfo?.multiPageId
        : null;

      const takeoffIds = annotationGroups
        .filter(
          (group) =>
            annotationQtyOrLinkChanged.changedAnnotationGroupIds.includes(group.id) &&
            group.estimateLineItemId &&
            (!group.multiPageId || group.multiPageId !== newMultiPageId)
        )
        .map((group) => group.estimateLineItemId);

      return { takeoffIds };
    })
  );

  isMigratingCompanyStylesInProgress$ = this.store.pipe(
    select(SharedGraphicalTakeoffSelectors.getMigratingCompanyStylesProgress)
  );

  showAddImageNoProjectPopup$ = this.store.select(SharedGraphicalTakeoffSelectors.getShowAddImageNoProjectPopup);

  canvasMode = toSignal(this.store.select(SharedGraphicalTakeoffSelectors.getCanvasMode));

  toggleAddImageNoProjectPopup(showAddImageNoProjectPopup: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleAddImageNoProjectPopup(showAddImageNoProjectPopup));
  }

  selectAnnotationsByTakeoffIds(takeoffIds: string[], isExternal: boolean = false) {
    this.store.dispatch(SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds({ takeoffIds, isExternal }));
  }

  selectAnnotationsByGroupIds(groupIds: string[], isExternal: boolean = false) {
    this.store.dispatch(SharedGraphicalTakeoffActions.selectAnnotationsByGroupIds({ groupIds, isExternal }));
  }

  drawSearchResults(resultsToDraw: ResultsToDraw) {
    this.store.dispatch(SharedGraphicalTakeoffActions.drawSearchResults({ resultsToDraw }));
  }

  getExistingCounts(countableAnnotations: CountTakeoffAnnotation[]): Promise<Count[]> {
    // this is a workaround to get a result from CanvasManager, which is where we currently have the logic to
    // transform canvas coords to pattern coords
    const resultPromise = firstValueFrom(
      this.actions$.pipe(ofType(SharedGraphicalTakeoffActions.getExistingCountsResults))
    );
    this.store.dispatch(SharedGraphicalTakeoffActions.getExistingCounts({ countableAnnotations }));
    return resultPromise.then((result) => result.counts);
  }

  activateAutoRenameDrawingTool() {
    this.store.dispatch(SharedGraphicalTakeoffActions.activateAutoRenameDrawingTool());
  }

  activateAutoCountTool(secondarySearchArea?: SecondarySearchArea) {
    this.store.dispatch(SharedGraphicalTakeoffActions.activateAutoCountTool({ secondarySearchArea }));
  }

  activateAutoCountMissedSymbolsTool() {
    this.store.dispatch(SharedGraphicalTakeoffActions.activateAutoCountMissedSymbolsTool());
  }

  copy() {
    this.store.dispatch(SharedGraphicalTakeoffActions.copy());
  }

  paste() {
    this.store.dispatch(SharedGraphicalTakeoffActions.paste());
  }

  undoInRun() {
    this.store.dispatch(SharedGraphicalTakeoffActions.undoInRun());
  }

  cancelRun(isExternal: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.cancelRun({ isExternal }));
  }

  resetActiveTool() {
    this.store.dispatch(SharedGraphicalTakeoffActions.resetActiveTool());
  }

  clearNextTakeoff(): void {
    this.activeCanvasService.clearNextTakeoff();
  }

  changeCanvasMode(mode: MODES) {
    this.store.dispatch(SharedGraphicalTakeoffActions.changeCanvasMode({ mode }));
  }

  setPendingCalibration(calibration: PendingCalibration) {
    this.store.dispatch(SharedGraphicalTakeoffActions.setPendingCalibration({ calibration }));
  }

  openLayerSelector() {
    this.store.dispatch(SharedGraphicalTakeoffActions.openLayerSelector());
  }

  openStyleSelector() {
    this.store.dispatch(SharedGraphicalTakeoffActions.openStyleSelector());
  }

  activateAddToRunTool() {
    this.store.dispatch(SharedGraphicalTakeoffActions.activateAddToRunTool());
  }

  uncountAnnotation() {
    this.store.dispatch(SharedGraphicalTakeoffActions.uncountAnnotation());
  }

  disconnect() {
    this.store.dispatch(SharedGraphicalTakeoffActions.disconnect());
  }

  togglePolarOverride() {
    this.store.dispatch(SharedGraphicalTakeoffActions.togglePolarOverride());
  }

  toggleAddersAndElevations() {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleAddersAndElevations());
  }
}
