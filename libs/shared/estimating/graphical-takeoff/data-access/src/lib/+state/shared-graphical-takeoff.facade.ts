import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';

import * as SharedGraphicalTakeoffActions from './shared-graphical-takeoff.actions';
import * as SharedGraphicalTakeoffSelectors from './shared-graphical-takeoff.selectors';

@Injectable()
export class SharedGraphicalTakeoffFacade {
  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   * @deprecated generated code //TODO: replace or remove
   */
  loaded$ = this.store.pipe(select(SharedGraphicalTakeoffSelectors.getSharedGraphicalTakeoffLoaded));
  isMigratingCompanyStylesInProgress$ = this.store.pipe(select(SharedGraphicalTakeoffSelectors.getMigratingCompanyStylesProgress));


  /** @deprecated generated code //TODO: replace or remove */
  allSharedGraphicalTakeoff$ = this.store.pipe(select(SharedGraphicalTakeoffSelectors.getAllSharedGraphicalTakeoff));

  showRenameCurrentDrawingForm$ = this.store.select(SharedGraphicalTakeoffSelectors.getShowRenameCurrentDrawingForm);

  showAddImageNoProjectPopup$ = this.store.select(SharedGraphicalTakeoffSelectors.getShowAddImageNoProjectPopup);

  toggleRenameCurrentDrawingForm(showRenameCurrentDrawingForm: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleRenameCurrentDrawingForm(showRenameCurrentDrawingForm));
  }

  toggleAddImageWithoutConnectPopup(showAddImageNoProjectPopup: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleAddImageWithoutConnectPopup(showAddImageNoProjectPopup));
  }

  constructor(private readonly store: Store) {}

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   * @deprecated generated code //TODO: replace or remove
   */
  init() {
    this.store.dispatch(SharedGraphicalTakeoffActions.initSharedGraphicalTakeoff());
  }
}
