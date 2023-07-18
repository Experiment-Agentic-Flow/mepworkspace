import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';

@Injectable()
export class DrawingsRenameReviewPopupFacade {
  isOpen$ = this.store.select(AutoRenameSelectors.getIsDrawingsRenameReviewPopupOpen);

  constructor(private store: Store) {}

  cancelled() {
    this.store.dispatch(AutoRenameActions.drawingsRenameReviewCancelled());
  }
}
