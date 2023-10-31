import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as splitCanvasActions from './split-canvas.actions';
import { SplitCanvasPartialState } from './split-canvas.reducer';
import { splitCanvasQuery } from './split-canvas.selector';

@Injectable({
  providedIn: 'root',
})
export class SplitCanvasFacade {
  isCanvasDetached$ = this.store.select(splitCanvasQuery.getIsCanvasDetached);

  constructor(private store: Store<SplitCanvasPartialState>) {}

  setCanvasDetached(isDetached: boolean) {
    this.store.dispatch(splitCanvasActions.isCanvasDetached({ isDetached }));
  }
}
