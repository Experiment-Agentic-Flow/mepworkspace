import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';
import { TrimbleContentExplorerPartialState } from './trimble-content-explorer.reducer';
import { trimbleContentExpolorerQuery } from './trimble-content-explorer.selectors';

@Injectable({
  providedIn: 'root',
})
export class TrimbleContentExplorerFacade {
  extendedData$ = this.store.select(trimbleContentExpolorerQuery.getExtendedData);

  constructor(protected store: Store<TrimbleContentExplorerPartialState>) {}

  getExtendedData(topazIds: string[]) {
    this.store.dispatch(TrimbleContentExplorerActions.getExtendedData({ topazIds }));
  }
}
