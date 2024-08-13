import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { DrawingComparePartialState } from './drawing-compare.reducer';
import * as DrawingCompareActions from './drawing-compare.actions';
import * as DrawingCompareSelectors from './drawing-compare.selectors';

@Injectable({
  providedIn: 'root',
})
export class DrawingCompareFacade {
  newVersionOverlayToggle$ = this.store.select(DrawingCompareSelectors.getNewVersionOverlayToggle);

  constructor(private store: Store<DrawingComparePartialState>) {}

  toggleNewVersionOverlay(value: boolean): void {
    this.store.dispatch(DrawingCompareActions.toggleNewVersionOverlay({ value }));
  }
}
