import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';
import { TrimbleContentExplorerPartialState } from "./trimble-content-explorer.reducer";
import { trimbleContentExpolorerQuery } from "./trimble-content-explorer.selectors";

@Injectable({
  providedIn: 'root',
})
export class TrimbleContentExplorerFacade {
  customData$ = this.store.select(trimbleContentExpolorerQuery.getCustomData);

  constructor(protected store: Store<TrimbleContentExplorerPartialState>) {}

  getCustomData(topazIds: string[]) {
    this.store.dispatch(TrimbleContentExplorerActions.getCustomData({ topazIds }));
  }
}
