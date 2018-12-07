import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { DrawingsState } from './drawings.reducer';
import { drawingsQuery } from './drawings.selectors';
import { LoadDrawings, ConvertDrawing, SelectDrawing, ClearSelectedDrawing, EditDrawingName, LoadDrawingScales, SelectDrawingScale, EditDrawingScale } from './drawings.actions';
import { filter, take, switchMap, map } from 'rxjs/operators';
import { EstimatesState, estimatesQuery } from '@hcworkspace/persist';

@Injectable()
export class DrawingsFacade {
  loaded$ = this.store.select(drawingsQuery.getLoaded);
  selectedDrawings$ = this.store.select(drawingsQuery.getSelectedDrawings);
  selectedId$ = this.store.select(drawingsQuery.getSelectedId);

  allDrawingScales$ = this.store.select(drawingsQuery.getAllScales);
  selectedScaleId$ = this.store.select(drawingsQuery.getSelectedScaleId);
  selectedScale$ = this.store.select(drawingsQuery.getSelectedDrawingScale);


  // TODO Should we be filtering the drawing store in memory? shouldnt all the drawings coming back from the server already be for the estimate?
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

  editDrawingName(drawingId: string, newName: string, oldName: string) {
    this.store.dispatch(new EditDrawingName(drawingId, newName, oldName));
  }

  editDrawingScale(drawingId: string, newScale: any, oldScale: any) {
    this.store.dispatch(new EditDrawingScale(drawingId, newScale, oldScale));
  }

  loadAllScales() {
    this.store.dispatch(new LoadDrawingScales());
  }

  selectDrawingScale(scaleId: string) {
    this.store.dispatch(new SelectDrawingScale(scaleId));
  }

}

