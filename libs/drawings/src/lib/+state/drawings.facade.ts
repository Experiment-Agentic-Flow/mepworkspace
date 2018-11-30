import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { DrawingsState } from './drawings.reducer';
import { drawingsQuery } from './drawings.selectors';
import { LoadDrawings, ConvertDrawing, SelectDrawing, ClearSelectedDrawing, EditDrawingName } from './drawings.actions';
import { filter, take } from 'rxjs/operators';
import { EstimatesState, estimatesQuery } from '@hcworkspace/persist';

@Injectable()
export class DrawingsFacade {

  loaded$ = this.store.select(drawingsQuery.getLoaded);
  public get allDrawings$() { return this.store.select(drawingsQuery.getAllDrawings) }

  selectedDrawings$ = this.store.select(drawingsQuery.getSelectedDrawings);
  selectedId$ = this.store.select(drawingsQuery.getSelectedId);

  constructor(private store: Store<{ drawings: DrawingsState, estimates: EstimatesState }>) { }

  loadAll() {
    this.store.select(estimatesQuery.getSelectedEstimates)
      .pipe(take(1), filter(selected => !!selected))
      .subscribe(estimate => this.store.dispatch(new LoadDrawings(estimate.id)));
  }

  convertDrawing(drawingId: string, filename: string) {
    this.store.dispatch(new ConvertDrawing(drawingId, filename));
  }


  selectDrawing(drawingId: string) {
    this.store.dispatch(new SelectDrawing(drawingId));
  }

  clearSelectedDrawing() {
    this.store.dispatch(new ClearSelectedDrawing());
  }

  editDrawingName(drawingId: string, newName: string, oldName: string) {
    this.store.dispatch(new EditDrawingName(drawingId, newName, oldName));
  }
}

