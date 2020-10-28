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
  SetCalibratedDrawingScale,
  EditDrawingScale,
  DeleteDrawing,
  EditDrawingOrder,
  SaveCalibratedDrawingScale,
  EditDrawingRotation,
  UploadDrawing
} from './drawings.actions';
import { switchMap, map } from 'rxjs/operators';
import { Scale } from '../models/scale-model';

@Injectable({
  providedIn: 'root'
})
export class DrawingsFacade {

  constructor(private store: Store<any>) {
  }

  loaded$ = this.store.select(drawingsQuery.getDrawingsLoaded);

  selectedDrawing$ = this.store.select(drawingsQuery.getSelectedDrawings);

  isDigitalDrawing$ = this.store.select(drawingsQuery.getIsDigitalDrawing);

  activeDrawingScale$ = this.store.select(drawingsQuery.getActiveDrawingScale);

  selectedId$ = this.store.select(drawingsQuery.getSelectedId);

  scalesLoaded$ = this.store.select(drawingsQuery.getScalesLoaded);

  allDrawingScales$ = this.store.select(drawingsQuery.getAllDrawingScales);

  selectedScaleId$ = this.store.select(drawingsQuery.getSelectedScaleId);

  selectedScale$ = this.store.select(drawingsQuery.getSelectedDrawingScale);

  suggestedScale$ = this.store.select(drawingsQuery.getSuggestedScale);

  allDrawings$ = this.store.select(drawingsQuery.getActiveEstimateId).pipe(
    switchMap(estimateId =>
      this.store.select(drawingsQuery.getAllDrawings).pipe(
        map(drawings => {
          // Local state may contain drawings for a previously selected estimate and won't be replaced until
          // drawings for the current estimate are returned from the server.
          // Filtering to the current estimate so we never see drawings for that previously selected estimate.
          // TODO look into better ways to clear state after cascading actions that may affect a different stores state
          return drawings.filter(drawing => drawing.estimateId === estimateId);
        })
      )
    )
  );

  allScales$ = this.store.select(drawingsQuery.getAllScales);

  convertingDrawings$ = this.store.select(drawingsQuery.getActiveEstimateId).pipe(
    switchMap(estimateId => {
      return this.store.select(drawingsQuery.getConvertingDrawings).pipe(
        map(conversions => conversions ? conversions.filter(drawing => drawing.estimateId === estimateId) : [])
      )
    })
  );

  loadAll(estimateId) {
    this.store.dispatch(new LoadDrawings(estimateId));
  }

  loadAllScales() {
    this.store.dispatch(new LoadDrawingScales());
  }

  convertDrawing(convertId: string, filename: string, estimateId, userId: string) {
    this.store.dispatch(new ConvertDrawing(convertId, filename, estimateId, userId));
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

  editDrawingOrder(drawingId: string, newOrder: number, oldOrder: number) {
    this.store.dispatch(new EditDrawingOrder(drawingId, newOrder, oldOrder));
  }

  editDrawingRotation(drawingId: string, newRotation: any, oldRotation: any) {
    this.store.dispatch(new EditDrawingRotation(drawingId, newRotation, oldRotation));
  }

  editDrawingScale(drawingId: string, newScale: any, oldScale: any) {
    this.store.dispatch(new EditDrawingScale(drawingId, newScale, oldScale));
  }

  selectDrawingScale(scaleId: string) {
    this.store.dispatch(new SelectDrawingScale(scaleId));
  }

  setCalibratedDrawingScale(calibratedScale: Scale) {
    this.store.dispatch(new SetCalibratedDrawingScale(calibratedScale));
  }

  saveCalibratedDrawingScale(calibratedScale: Scale) {
    this.store.dispatch(new SaveCalibratedDrawingScale(calibratedScale));
  }


  uploadDrawing(convertTo: string, filename: string, estimateId, userId: string) {
    this.store.dispatch(new UploadDrawing(convertTo, filename, estimateId, userId));
  }
}
