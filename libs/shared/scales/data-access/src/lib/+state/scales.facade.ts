import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { ScalesPartialState } from "./scales.reducer";
import * as ScalesActions from './scales.actions';
import { scalesQuery } from "./scales.selectors";
import { Scale } from "@hcworkspace/data-models/estimate-models";

@Injectable()
export class ScalesFacade {
  scales$ = this.store.select(scalesQuery.getScales);
  isScalesLoaded$ = this.store.select(scalesQuery.isScalesLoaded);

  scaleCreated$ = this.store.select(scalesQuery.createdScale);
  constructor(private store: Store<ScalesPartialState>) { }

  loadScales() {
    this.store.dispatch(ScalesActions.loadScales());
  }

  createScale(scale: Scale){
    this.store.dispatch(ScalesActions.createScale( { payload: scale }));
  }
}
