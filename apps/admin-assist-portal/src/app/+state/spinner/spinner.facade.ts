import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { spinnerQuery } from './spinner.selector';
import { SpinnerState } from './spinner.reducer';
import { HideSpinner, ShowSpinner } from './spinner.actions';

@Injectable({
  providedIn: 'root',
})
export class SpinnerFacade {
  showSpinner$ = this.store.select(spinnerQuery.getShowSpinner);

  constructor(private store: Store<{ state: SpinnerState }>) {}

  showSpinner() {
    this.store.dispatch(new ShowSpinner());
  }

  hideSpinner() {
    this.store.dispatch(new HideSpinner());
  }
}
