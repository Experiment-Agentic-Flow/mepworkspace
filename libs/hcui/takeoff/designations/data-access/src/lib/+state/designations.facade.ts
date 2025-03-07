import { Injectable, Signal } from '@angular/core';
import { Store } from '@ngrx/store';
import * as DesignationsActions from './designations.actions';
import { DesignationsPartialState } from './designations.reducer';
import * as DesignationsSelectors from './designations.selectors';

@Injectable({
  providedIn: 'root',
})
export class DesignationsFacade {
  categoryId: Signal<string>;

  constructor(private store: Store<DesignationsPartialState>) {
    this.categoryId = this.store.selectSignal(DesignationsSelectors.getCategoryId);
  }

  designationsActivated(categoryId: string) {
    this.store.dispatch(DesignationsActions.designationsActivated({ categoryId }));
  }

  designationsDeactivated() {
    this.store.dispatch(DesignationsActions.designationsDeactivated());
  }
}
