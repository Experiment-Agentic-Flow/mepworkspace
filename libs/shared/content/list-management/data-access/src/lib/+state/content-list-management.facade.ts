import { Store } from '@ngrx/store';
import * as ContentListManagementActions from './content-list-management.actions';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ContentListManagementFacade {
  constructor(private store: Store) {}

  clearState() {
    this.store.dispatch(ContentListManagementActions.clearState());
  }
}
