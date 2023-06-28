import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import * as AutoRenameSelectors from './auto-rename.selectors';

@Injectable()
export class AutoRenameDrawingsContainerFacade {
  isDrawingsSelectionPopupOpen$ = this.store.select(AutoRenameSelectors.getIsDrawingsSelectionPopupOpen);

  constructor(private store: Store) {}
}
