import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import * as SharedGraphicalTakeoffActions from './shared-graphical-takeoff.actions';
import * as SharedGraphicalTakeoffSelectors from './shared-graphical-takeoff.selectors';

@Injectable()
export class SharedGraphicalTakeoffFacade {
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

  activateAutoRenameDrawingTool() {
    this.store.dispatch(SharedGraphicalTakeoffActions.activateAutoRenameDrawingTool());
  }

  resetActiveTool() {
    this.store.dispatch(SharedGraphicalTakeoffActions.resetActiveTool());
  }

  constructor(private readonly store: Store) {}
}
