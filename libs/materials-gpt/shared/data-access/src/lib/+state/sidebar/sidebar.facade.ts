import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromSidebar from './sidebar.reducer';
import { Actions } from '@ngrx/effects';

@Injectable()
export class SidebarFacade {
  constructor(
    protected store: Store<fromSidebar.SidebarPartialState>,
    protected actions$: Actions
  ) {}
}
