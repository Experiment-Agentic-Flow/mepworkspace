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

  constructor(private readonly store: Store) {}
}
