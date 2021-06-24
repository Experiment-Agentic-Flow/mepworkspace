import { Injectable } from '@angular/core';

import { select, Store, Action } from '@ngrx/store';

import * as fromSharedSettingsDataAccess from './shared-settings-data-access.reducer';
import * as SharedSettingsDataAccessSelectors from './shared-settings-data-access.selectors';

@Injectable()
export class SharedSettingsDataAccessFacade {
  loaded$ = this.store.pipe(select(SharedSettingsDataAccessSelectors.getSharedSettingsDataAccessLoaded));
  allSharedSettingsDataAccess$ = this.store.pipe(
    select(SharedSettingsDataAccessSelectors.getAllSharedSettingsDataAccess)
  );
  selectedSharedSettingsDataAccess$ = this.store.pipe(select(SharedSettingsDataAccessSelectors.getSelected));

  constructor(private store: Store<fromSharedSettingsDataAccess.SharedSettingsDataAccessPartialState>) {}

  dispatch(action: Action) {
    this.store.dispatch(action);
  }
}
