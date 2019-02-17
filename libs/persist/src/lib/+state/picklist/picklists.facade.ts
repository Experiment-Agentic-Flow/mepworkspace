import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { PicklistsPartialState, SystemSetupViewModel } from './picklists.reducer';
import { picklistsQuery } from './picklists.selectors';
import { LoadPicklists, CreateSystem, DeleteSystem } from './picklists.actions';

@Injectable()
export class PicklistsFacade {
 
  loaded$ = this.store.pipe(select(picklistsQuery.getLoaded));
  allPicklists$ = this.store.pipe(select(picklistsQuery.getAllPicklists));
  selectedPicklists$ = this.store.pipe(select(picklistsQuery.getSelectedPicklists));

  //loadedSystemEstimate$ =  this.store.select(picklistsQuery.getLoadedForEstimate);
  //allSystemsForEstimate$ = this.store.select(picklistsQuery.getAllSystems);

  constructor(private store: Store<PicklistsPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadPicklists());
  }

  createSystem(systems: SystemSetupViewModel[]) {
    this.store.dispatch(new CreateSystem(systems));
  }

  deleteSystem(systems: SystemSetupViewModel[]): any {
    this.store.dispatch(new DeleteSystem(systems));
  }
}
