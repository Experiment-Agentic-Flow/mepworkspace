import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { TrimbleContentExplorerPartialState } from "./trimble-content-explorer.reducer";
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';
import { trimbleContentExpolorerQuery } from "./trimble-content-explorer.selectors";
import { Actions, ofType } from "@ngrx/effects";
import { map } from "rxjs";

@Injectable({
  providedIn: 'root',
})
export class TrimbleContentExplorerFacade {
  customData$ = this.store.select(trimbleContentExpolorerQuery.getCustomData);

  constructor(private actions$: Actions, protected store: Store<TrimbleContentExplorerPartialState>) {}

  getCustomData(topazIds: string[]) {
    this.store.dispatch(TrimbleContentExplorerActions.getCustomData({ topazIds }));
  }
}
