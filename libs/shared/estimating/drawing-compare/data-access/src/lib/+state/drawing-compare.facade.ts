import { get } from 'jquery';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { DrawingComparePartialState } from './drawing-compare.reducer';
import * as DrawingCompareActions from './drawing-compare.actions';
import * as DrawingCompareSelectors from './drawing-compare.selectors';

@Injectable({
  providedIn: 'root',
})
export class DrawingCompareFacade {
  showDrawingCompareSidePanel$ = this.store.select(DrawingCompareSelectors.getShowDrawingComparePanel);
  showNewVersionOverlay$ = this.store.select(DrawingCompareSelectors.getShowNewVersionOverlay);
  showNewVersionToast$ = this.store.select(DrawingCompareSelectors.getShowNewVersionToast);

  constructor(private store: Store<DrawingComparePartialState>) {}

  toggleDrawingCompareSidePanel(value: boolean): void {
    this.store.dispatch(DrawingCompareActions.toggleDrawingCompareSidePanel({ value }));
  }

  toggleNewVersionOverlay(value: boolean): void {
    this.store.dispatch(DrawingCompareActions.toggleNewVersionOverlay({ value }));
  }

  toggleNewVersionToast(value: boolean): void {
    this.store.dispatch(DrawingCompareActions.toggleNewVersionToast({ value }));
  }
}
