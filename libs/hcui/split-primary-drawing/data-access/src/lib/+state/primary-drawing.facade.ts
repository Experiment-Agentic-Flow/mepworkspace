import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as primaryDrawingActions from './primary-drawing.actions';
import { PrimaryDrawingPartialState } from './primary-drawing.reducer';
import { primaryDrawingQuery } from './primary-drawing.selector';

@Injectable({
  providedIn: 'root',
})
export class PrimaryDrawingFacade {
  isPrimaryDrawingDetached$ = this.store.select(primaryDrawingQuery.getIsPrimaryDrawingDetached);

  constructor(private store: Store<PrimaryDrawingPartialState>) {}

  primaryDrawingDetached() {
    this.store.dispatch(primaryDrawingActions.primaryDrawingDetached());
  }

  primaryDrawingCombined() {
    this.store.dispatch(primaryDrawingActions.primaryDrawingCombined());
  }
}
