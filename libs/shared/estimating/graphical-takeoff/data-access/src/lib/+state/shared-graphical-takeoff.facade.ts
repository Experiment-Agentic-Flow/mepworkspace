import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import * as SharedGraphicalTakeoffActions from './shared-graphical-takeoff.actions';
import * as SharedGraphicalTakeoffSelectors from './shared-graphical-takeoff.selectors';
import { Count, ResultsToDraw, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { Actions, ofType } from '@ngrx/effects';
import { firstValueFrom, Observable } from 'rxjs';
import { CountTakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';

@Injectable()
export class SharedGraphicalTakeoffFacade {
  constructor(private readonly store: Store, private readonly actions$: Actions) {}

  isMigratingCompanyStylesInProgress$ = this.store.pipe(
    select(SharedGraphicalTakeoffSelectors.getMigratingCompanyStylesProgress)
  );

  showRenameCurrentDrawingForm$ = this.store.select(SharedGraphicalTakeoffSelectors.getShowRenameCurrentDrawingForm);

  showAddImageNoProjectPopup$ = this.store.select(SharedGraphicalTakeoffSelectors.getShowAddImageNoProjectPopup);

  toggleRenameCurrentDrawingForm(showRenameCurrentDrawingForm: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleRenameCurrentDrawingForm(showRenameCurrentDrawingForm));
  }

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

  cancelRun(isExternal: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.cancelRun({ isExternal }));
  }

  resetActiveTool() {
    this.store.dispatch(SharedGraphicalTakeoffActions.resetActiveTool());
  }
}
