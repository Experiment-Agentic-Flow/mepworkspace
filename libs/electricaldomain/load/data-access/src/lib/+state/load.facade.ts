import { Injectable, inject } from '@angular/core';
import { Store, select } from '@ngrx/store';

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
  fetchedRegulation$ = this.store.pipe(select(LoadSelectors.fetchedRegulation));
  fetchedLoadTypeOptions$ = this.store.pipe(select(LoadSelectors.fetchedLoadTypeOptions));
  fetchedLoadingOptions$ = this.store.pipe(select(LoadSelectors.fetchedLoadingSettingsOptions));
  fetchedPhaseOptions$ = this.store.pipe(select(LoadSelectors.fetchedPhaseOptions));
  is30mARcdRequired$ = this.store.pipe(select(LoadSelectors.is30mARcdRequired));
  isAfddRequired$ = this.store.pipe(select(LoadSelectors.isAfddRequired));
  earthFaultDisconnectionTimeOptions$ = this.store.pipe(select(LoadSelectors.earthFaultDisconnectionTimeOptions));
  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */
  // init() {
  //   this.store.dispatch(LoadActions.initLoad());
  // }
}
