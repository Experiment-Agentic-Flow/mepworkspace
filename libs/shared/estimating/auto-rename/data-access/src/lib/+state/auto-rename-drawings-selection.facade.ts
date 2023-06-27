import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import * as AutoRenameActions from './auto-rename.actions';

@Injectable()
export class AutoRenameDrawingsSelectionFacade {
  constructor(private store: Store) {}

  cancelClicked(){
    this.store.dispatch(AutoRenameActions.drawingsSelectionCancelClicked());
  }
}
