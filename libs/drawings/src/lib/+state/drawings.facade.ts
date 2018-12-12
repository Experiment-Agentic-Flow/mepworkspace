import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { drawingsQuery } from './drawings.selectors';
import { LoadDrawings, ConvertDrawing, SelectDrawing, ClearSelectedDrawing, EditDrawingName, LoadDrawingScales, SelectDrawingScale, EditDrawingScale, DeleteDrawing } from './drawings.actions';
import { filter, take, switchMap, map, tap, mergeMap } from 'rxjs/operators';
import { estimatesQuery } from '@hcworkspace/persist';

@Injectable()
export class DrawingsFacade {
  loaded$ = this.store.select(drawingsQuery.getLoaded);
  selectedDrawings$ = this.store.select(drawingsQuery.getSelectedDrawings);
  selectedId$ = this.store.select(drawingsQuery.getSelectedId);

  allDrawingScales$ = this.store.select(drawingsQuery.getAllScales);
  selectedScaleId$ = this.store.select(drawingsQuery.getSelectedScaleId);
  selectedScale$ = this.store.select(drawingsQuery.getSelectedDrawingScale);

  allDrawings$ = this.store.select(estimatesQuery.getSelectedEstimates).pipe(
    switchMap(estimate => this.store.select(drawingsQuery.getAllDrawings).pipe(
      map(drawings => {
        // Local state may contain drawings for a previously selected estimate and won't be replaced until 
        // drawings for the current estimate are retruned from the server.
        // Filtering to the current estimate so we never see drawings for that previously selected estimate.
        return drawings.filter(d => d.jobId === estimate.id);
      })
    ))
  );

  convertingDrawings$ = this.store.select(estimatesQuery.getSelectedEstimates).pipe(
      switchMap(estimate => this.store.select(drawingsQuery.getConvertingDrawings).pipe(
          map(conversions => {
            return conversions.filter(drawing => drawing.jobId === estimate.id);
          })
      ))
    );

  constructor(private store: Store<any>) { }

  loadAll() {
    this.store.dispatch(new LoadDrawings());
  }

  convertDrawing(drawingId: string, filename: string) {
    this.store.select(estimatesQuery.getSelectedEstimates)
      .pipe((take(1)))
      .subscribe(estimate => this.store.dispatch(new ConvertDrawing(drawingId, filename, estimate.id)));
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

