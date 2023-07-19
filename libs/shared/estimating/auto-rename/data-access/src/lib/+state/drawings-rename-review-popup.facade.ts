import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';
import { DrawingRename } from '@hcworkspace/shared/estimating/auto-rename/model';

@Injectable()
export class DrawingsRenameReviewPopupFacade {
  isOpen$ = this.store.select(AutoRenameSelectors.getIsDrawingsRenameReviewPopupOpen);
  renameDrawings$ = this.store.select(AutoRenameSelectors.getRenameDrawings);
  selectedRenameDrawings$ = this.store.select(AutoRenameSelectors.getSelectedRenameDrawings);

  constructor(private store: Store) {}

  cancelled() {
    this.store.dispatch(AutoRenameActions.drawingsRenameReviewCancelled());
  }

  renameDrawingsSelected(selectedRenameDrawings: Array<DrawingRename>) {
    this.store.dispatch(AutoRenameActions.renameDrawingsSelected({ selectedRenameDrawings }));
  }
}
