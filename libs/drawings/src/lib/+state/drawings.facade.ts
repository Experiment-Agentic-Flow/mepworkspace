import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { DrawingsState } from './drawings.reducer';
import { drawingsQuery } from './drawings.selectors';
<<<<<<< HEAD
import { LoadDrawings, ConvertDrawing, SelectDrawing, ClearSelectedDrawing, DeleteDrawing } from './drawings.actions';
import { filter, take } from 'rxjs/operators';
=======
import { LoadDrawings, ConvertDrawing, SelectDrawing, ClearSelectedDrawing } from './drawings.actions';
import { filter, take, switchMap, map } from 'rxjs/operators';
>>>>>>> dev-solihull
import { EstimatesState, estimatesQuery } from '@hcworkspace/persist';

@Injectable()
export class DrawingsFacade {
  loaded$ = this.store.select(drawingsQuery.getLoaded);
  selectedDrawings$ = this.store.select(drawingsQuery.getSelectedDrawings);
  selectedId$ = this.store.select(drawingsQuery.getSelectedId);

  allDrawings$ = this.store.select(estimatesQuery.getSelectedEstimates).pipe(
    switchMap(estimate => this.store.select(drawingsQuery.getAllDrawings).pipe(
      map(drawings => {
        return drawings.filter(d => d.jobId === estimate.id);
      })
    ))
  );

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

  deleteDrawing(drawingId: string) {
    this.store.dispatch(new DeleteDrawing(drawingId));
  }

}

