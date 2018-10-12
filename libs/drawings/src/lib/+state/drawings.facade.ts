import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { DrawingsState } from './drawings.reducer';
import { drawingsQuery } from './drawings.selectors';
import { LoadDrawings } from './drawings.actions';

@Injectable()
export class DrawingsFacade {
  loaded$ = this.store.select(drawingsQuery.getLoaded);
  allDrawings$ = this.store.select(drawingsQuery.getAllDrawings);
  selectedDrawings$ = this.store.select(drawingsQuery.getSelectedDrawings);

  constructor(private store: Store<{ drawings: DrawingsState }>) {}

  loadAll() {
    this.store.dispatch(new LoadDrawings());
  }
}
