import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { AnnotationSelectionManager } from '../framework/core/annotation-selection.manager';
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
    // TODO dispatch action when is implemented shared-graphical-takeoff-framework
    // and then use annotationSelectionManager
    this.annotationSelectionManager.selectAnnotationsByTakeoffId(takeoffIds, isExternal);
  }

  selectAnnotationsByGroupIds(groupIds: string[], isExternal: boolean = false) {
    // TODO dispatch action when is implemented shared-graphical-takeoff-framework
    // and then use annotationSelectionManager
    this.annotationSelectionManager.selectAnnotationsByGroupIds(groupIds, isExternal);
  }

  constructor(private readonly store: Store, private annotationSelectionManager: AnnotationSelectionManager) {}
}
