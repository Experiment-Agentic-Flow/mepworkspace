import { Injectable, inject } from '@angular/core';
import { select, Store } from '@ngrx/store';

import * as LoadActions from './load.actions';
import * as LoadSelectors from './load.selectors';

@Injectable()
export class LoadFacade {
  private readonly store = inject(Store);

  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  fetchedProjectId$ = this.store.pipe(select(LoadSelectors.fetchedProjectId));
  fetchedLoadId$ = this.store.pipe(select(LoadSelectors.fetchedLoadId));
  isLoaded$ = this.store.pipe(select(LoadSelectors.isLoaded));
  fetchedLoad$ = this.store.pipe(select(LoadSelectors.fetchedLoad));

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */
  // init() {
  //   this.store.dispatch(LoadActions.initLoad());
  // }
}
