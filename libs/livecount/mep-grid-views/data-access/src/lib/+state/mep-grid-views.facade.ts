import { Injectable, inject } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as MepGridViewsActions from './mep-grid-views.actions';
import * as MepGridViewsFeature from './mep-grid-views.reducer';
import * as MepGridViewsSelectors from './mep-grid-views.selectors';

@Injectable()
export class MepGridViewsFacade {
  private readonly store = inject(Store);
  isPopupVisible$ = this.store.pipe(select(MepGridViewsSelectors.isPopupVisible));

  toggleCreateViewDialog = (toggleDialog: boolean) =>
    this.store.dispatch(MepGridViewsActions.toggleCreateViewDialog({ state: toggleDialog }));
}
