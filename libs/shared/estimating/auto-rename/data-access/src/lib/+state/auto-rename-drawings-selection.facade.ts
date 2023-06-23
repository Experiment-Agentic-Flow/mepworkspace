import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import * as AutoRenameSelectors from './auto-rename.selectors';
import * as AutoRenameActions from './auto-rename.actions';

@Injectable()
export class AutoRenameDrawingsSelectionFacade {
  isPopupOpen$ = this.store.select(AutoRenameSelectors.getIsDrawingsSelectionPopupOpen);

  constructor(private store: Store) {}

  popupCancelled(){
    this.store.dispatch(AutoRenameActions.drawingsSelectionPopupCancelled());
  }
}
