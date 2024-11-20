import { Store } from '@ngrx/store';
import * as ContentListManagementSelectors from './content-list-management.selectors';
import * as ContentListManagementActions from './content-list-management.actions';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ContentListManagementFacade {
  showSanitizedContentSignal = this.store.selectSignal(ContentListManagementSelectors.getShowSanitizedContent);

  constructor(private store: Store) {}

  showSanitizedContent() {
    this.store.dispatch(ContentListManagementActions.showSanitizedContent());
  }

  clearState() {
    this.store.dispatch(ContentListManagementActions.clearState());
  }
}
