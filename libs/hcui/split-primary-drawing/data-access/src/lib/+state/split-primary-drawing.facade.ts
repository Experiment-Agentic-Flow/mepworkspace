import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as primaryDrawingActions from './split-primary-drawing.actions';
import { PrimaryDrawingPartialState } from './split-primary-drawing.reducer';
import { primaryDrawingQuery } from './split-primary-drawing.selector';

@Injectable({
  providedIn: 'root',
})
export class SplitPrimaryDrawingFacade {
  isPrimaryDrawingDetached$ = this.store.select(primaryDrawingQuery.getIsPrimaryDrawingDetached);
  isLinkingInProgress$ = this.store.select(primaryDrawingQuery.getIsLinkingInProgress);

  constructor(private store: Store<PrimaryDrawingPartialState>) {}

  splitPrimaryDrawing() {
    this.store.dispatch(primaryDrawingActions.splitPrimaryDrawing());
  }

  combinePrimaryDrawing() {
    this.store.dispatch(primaryDrawingActions.combinePrimaryDrawing());
  }

  setIsPrimaryDrawingDetached() {
    this.store.dispatch(primaryDrawingActions.setIsPrimaryDrawingDetached());
  }

  showDrawingSnackbar() {
    this.store.dispatch(primaryDrawingActions.showSnackbarForLinkAnnotation());
  }
}
