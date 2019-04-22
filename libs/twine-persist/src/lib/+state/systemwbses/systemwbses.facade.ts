import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { systemwbsesQuery } from './systemwbses.selectors';
import { SystemwbsesPartialState } from './systemwbses.reducer';
import { LoadSystemwbses } from './systemwbses.actions';

@Injectable({
  providedIn: 'root'
})
export class SystemwbsesFacade {
  allSystemWbses$ = this.store.pipe(select(systemwbsesQuery.getAllSystemwbses));


  constructor(private store: Store<SystemwbsesPartialState>) {}

  loadAllSystemWbses() {
    this.store.dispatch(new LoadSystemwbses());
  }

}
