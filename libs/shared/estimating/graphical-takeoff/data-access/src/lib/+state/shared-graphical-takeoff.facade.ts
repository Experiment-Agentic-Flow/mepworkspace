import { computed, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { CountTakeoffAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { Count, ResultsToDraw, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import {
  ISO_IMPERIAL_SCALE_ID,
  ISO_METRIC_SCALE_ID,
  MODES,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import { filter, firstValueFrom, map, race, take, withLatestFrom } from 'rxjs';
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

  takeoffEditingDisabled$ = this.store.select(SharedGraphicalTakeoffSelectors.getTakeoffEditingDisabled);
  takeoffEditingDisabled = toSignal(this.takeoffEditingDisabled$);

  polarMode = toSignal(this.store.select(SharedGraphicalTakeoffSelectors.getPolarMode));

  isInitializedCanvasManager$ = this.store.select(SharedGraphicalTakeoffSelectors.getIsInitializedCanvasManager);
  isInitializedCanvasManager = toSignal(this.isInitializedCanvasManager$);

  isCanvasViewportSet$ = this.store.select(SharedGraphicalTakeoffSelectors.getIsCanvasViewportSet);

  isCrossHairEnabled$ = this.store.select(SharedGraphicalTakeoffSelectors.getIsCrossHairEnabled);
  isCrossHairEnabled = toSignal(this.isCrossHairEnabled$);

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

  loadedDrawingId$ = this.store.select(SharedGraphicalTakeoffSelectors.getLoadedDrawingId);
  loadedDrawingId = toSignal(this.loadedDrawingId$);
  loadedDrawingName = toSignal(this.store.select(SharedGraphicalTakeoffSelectors.getLoadedDrawingName));
  loadedDrawingScale = toSignal(this.store.select(SharedGraphicalTakeoffSelectors.getLoadedDrawingScale));
  loadedDrawingScaleMultiplier = toSignal(
    this.store.select(SharedGraphicalTakeoffSelectors.getLoadedDrawingScaleMultiplier)
  );

  dpi = toSignal(this.store.select(SharedGraphicalTakeoffSelectors.getDpi));
  isIsometric = computed(() => {
    const scaleId = this.loadedDrawingScale()?.id;
    const isIsometric = [ISO_IMPERIAL_SCALE_ID, ISO_METRIC_SCALE_ID].includes(scaleId);

    return isIsometric;
  });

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

  disableTakeoffEditing(disable: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.disableTakeoffEditing({ disable }));
  }

  setPolarMode(isActive: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.setPolarMode({ isActive }));
  }

  toggleIsInitializedCanvasManager(initialize: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleIsInitializedCanvasManager({ initialize }));
  }

  toggleIsCanvasViewportSet(isSet: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleIsCanvasViewportSet({ isSet }));
  }

  toggleIsCrossHairEnabled(isEnabled: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleIsCrossHairEnabled({ isEnabled }));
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

  setLoadedDrawing(drawing: Drawing) {
    this.store.dispatch(SharedGraphicalTakeoffActions.setLoadedDrawing({ drawing }));
  }

  setDpi(dpi: number) {
    this.store.dispatch(SharedGraphicalTakeoffActions.setDpi({ dpi }));
  }

  async waitDrawingLoadedForAnnotations(annotations: UngroupedAnnotation[]) {
    if (annotations.length < 1) {
      // no particular drawing needed, the loaded one is ok
      return true;
    }

    const drawingId = annotations[0].drawingId;

    const loadedDrawingId = await race(
      this.loadedDrawingId$.pipe(filter((loadedId) => loadedId === drawingId)),
      this.activeCanvasService.loadAnnotationsRequested$
    )
      .pipe(take(1))
      .toPromise();

    if (!loadedDrawingId) {
      // another annotations load was requested, forget this
      return false;
    }

    return true;
  }

  /**
   * Runs the given callback when CanvasManager is initialized (immediately if already initialized).
   */
  whenCanvasManagerIsInitialized(callback: () => void) {
    this.isInitializedCanvasManager$
      .pipe(
        filter((initialized) => initialized),
        take(1)
      )
      .subscribe(() => {
        callback();
      });
  }

  /**
   * Runs the given callback when viewport is set.
   */
  whenViewportIsSet(callback: () => void) {
    this.isCanvasViewportSet$
      .pipe(
        filter((set) => set),
        take(1)
      )
      .subscribe(() => {
        callback();
      });
  }
}
