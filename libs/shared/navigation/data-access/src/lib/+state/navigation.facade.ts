import { Injectable } from '@angular/core';

import { select, Store, Action } from '@ngrx/store';

import * as fromNavigation from './navigation.reducer';
import * as NavigationSelectors from './navigation.selectors';

@Injectable()
export class NavigationFacade {
  loaded$ = this.store.pipe(select(NavigationSelectors.getNavigationLoaded));
  allNavigation$ = this.store.pipe(select(NavigationSelectors.getAllNavigation));
  selectedNavigation$ = this.store.pipe(select(NavigationSelectors.getSelected));

  constructor(private store: Store<fromNavigation.NavigationPartialState>) {}

  dispatch(action: Action) {
    this.store.dispatch(action);
  }
}
