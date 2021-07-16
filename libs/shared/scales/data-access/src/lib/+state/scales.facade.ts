import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { ScalesPartialState } from "./scales.reducer";
import * as ScalesActions from './scales.actions';
import { scalesQuery } from "./scales.selectors";


@Injectable()
export class ScalesFacade {
  scales$ = this.store.select(scalesQuery.getScales);
  isScalesLoading$ = this.store.select(scalesQuery.isScalesLoading);

  constructor(private store: Store<ScalesPartialState>) { }

  loadScales() {
    this.store.dispatch(ScalesActions.loadScales());
  }

}
