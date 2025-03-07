import { Store } from '@ngrx/store';
import * as ContextSelectors from './context.selectors';
import * as ContextActions from './context.actions';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ContextFacade {
  isSanitizedContentShown = this.store.selectSignal(ContextSelectors.getIsSanitizedContentShown);
  isOrderedContentShown = this.store.selectSignal(ContextSelectors.getIsOrderedContentShown);

  constructor(private store: Store) {}

  showSanitizedContent() {
    this.store.dispatch(ContextActions.showSanitizedContent());
  }

  showOrderedContent() {
    this.store.dispatch(ContextActions.showOrderedContent());
  }

  clearSanitizedView() {
    this.store.dispatch(ContextActions.clearSanitizedView());
  }

  acceptAllSanitizedItems() {
    this.store.dispatch(ContextActions.acceptAllSanitizedItems());
  }
}
