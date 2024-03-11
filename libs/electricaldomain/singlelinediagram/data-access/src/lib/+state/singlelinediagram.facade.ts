import { Injectable, inject } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as SinglelinediagramActions from './singlelinediagram.actions';
import * as SinglelinediagramFeature from './singlelinediagram.reducer';
import * as SinglelinediagramSelectors from './singlelinediagram.selectors';

@Injectable()
export class SinglelinediagramFacade {
  private readonly store = inject(Store);

  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  loaded$ = this.store.pipe(select(SinglelinediagramSelectors.selectSinglelinediagramLoaded));
  allSinglelinediagram$ = this.store.pipe(select(SinglelinediagramSelectors.selectAllSinglelinediagram));
  selectedSinglelinediagram$ = this.store.pipe(select(SinglelinediagramSelectors.selectEntity));

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */
  init() {
    this.store.dispatch(SinglelinediagramActions.initSinglelinediagram());
  }
}
