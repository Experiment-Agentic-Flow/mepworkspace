import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { drawingsQuery } from './drawings.selectors';
import {
  LoadDrawings,
  ConvertDrawing,
  SelectDrawing,
  ClearSelectedDrawing,
  EditDrawingName,
  LoadDrawingScales,
  SelectDrawingScale,
  EditDrawingScale,
  DeleteDrawing
} from './drawings.actions';
import { filter, take, switchMap, map } from 'rxjs/operators';
import { estimatesQuery } from '@hcworkspace/persist';

@Injectable()
export class DrawingsFacade {
  loaded$ = this.store.select(drawingsQuery.getLoaded);
  selectedDrawings$ = this.store.select(drawingsQuery.getSelectedDrawings);
  selectedId$ = this.store.select(drawingsQuery.getSelectedId);

  allScales$ = this.store.select(drawingsQuery.getAllScales);
  allDrawingScales$ = this.store.select(drawingsQuery.getAllDrawingScales);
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

  constructor(private store: Store<any>) { }

  loadAll() {
    this.store.dispatch(new LoadDrawings());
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

