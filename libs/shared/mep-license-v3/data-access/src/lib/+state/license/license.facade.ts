import { Injectable } from '@angular/core';

import { select, Store, Action } from '@ngrx/store';

import * as fromLicense from './license.reducer';
import * as LicenseSelectors from './license.selectors';

@Injectable()
export class LicenseFacade {
  loaded$ = this.store.pipe(select(LicenseSelectors.getLicenseLoaded));
  allLicense$ = this.store.pipe(select(LicenseSelectors.getAllLicense));
  selectedLicense$ = this.store.pipe(select(LicenseSelectors.getSelected));

  constructor(private store: Store<fromLicense.LicensePartialState>) {}

  dispatch(action: Action) {
    this.store.dispatch(action);
  }
}
