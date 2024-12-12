import { Store } from '@ngrx/store';
import * as ContextSelectors from './context.selectors';
import * as ContextActions from './context.actions';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ContextFacade {
  isSanitizedContentShown = this.store.selectSignal(ContextSelectors.getIsSanitizedContentShown);

  constructor(private store: Store) {}

  showSanitizedContent() {
    this.store.dispatch(ContextActions.showSanitizedContent());
  }

  clearSanitizedView() {
    this.store.dispatch(ContextActions.clearSanitizedView());
  }

  acceptAllSanitizedItems() {
    this.store.dispatch(ContextActions.acceptAllSanitizedItems());
  }
}
