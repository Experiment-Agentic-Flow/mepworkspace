import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { DrawingsState } from './drawings.reducer';
import { drawingsQuery } from './drawings.selectors';
import { LoadDrawings, ConvertDrawing } from './drawings.actions';
import { filter, take } from 'rxjs/operators';
import { EstimatesState, estimatesQuery } from '@hcworkspace/persist';

@Injectable()
export class DrawingsFacade {

  loaded$ = this.store.select(drawingsQuery.getLoaded);
  public get allDrawings$() { return this.store.select(drawingsQuery.getAllDrawings) }

  selectedDrawings$ = this.store.select(drawingsQuery.getSelectedDrawings);

  constructor(private store: Store<{ drawings: DrawingsState, estimates: EstimatesState }>) { }

  loadAll() {
    this.store.select(estimatesQuery.getSelectedEstimates)
              .pipe(take(1),filter(selected => !!selected))
              .subscribe(estimate => this.store.dispatch(new LoadDrawings(estimate.id)));
    }

  convertDrawing(drawingId: string, filename: string) {
    this.store.dispatch(new ConvertDrawing(drawingId, filename));
  }
}

