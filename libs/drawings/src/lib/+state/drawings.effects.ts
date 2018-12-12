import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { DrawingsState } from './drawings.reducer';
import { DrawingsService } from '../services/drawings.service';
import { concatMap, skip, catchError, mergeMap, mapTo } from 'rxjs/operators';
import { of } from 'rxjs';
import { ToastService } from '@hcworkspace/toast';
import {
  LoadDrawings,
  DrawingsLoaded,
  DrawingsLoadError,
  DrawingsActionTypes,
  ConvertDrawing,
  ConvertDrawingError,
  DeleteDrawingSuccess,
  EditDrawingName,
  EditDrawingNameSuccess,
  EditDrawingNameError,
  ConvertDrawingSuccess
} from './drawings.actions';
import { DrawingsConfig } from '../config/drawings.config';
import { Store } from '@ngrx/store';
import { ScalesService } from '../services/scales.service';

@Injectable()
export class DrawingsEffects {
  constructor(
    private dataPersistence: DataPersistence<DrawingsState>,
    private drawingService: DrawingsService,
    private actions$: Actions,
    private toastService: ToastService
  ) {}

  @Effect()
  loadDrawings$ = this.dataPersistence.fetch(DrawingsActionTypes.LoadDrawings, {
      run: (action: LoadDrawings, state: DrawingsState) => {
      return this.drawingService
        .getDrawingsForEstimate()
        .map(data => new DrawingsLoaded(data));
    },
    onError: (action: LoadDrawings, error) => {
      console.error('Error', error);
      return new DrawingsLoadError(error);
    }
  });

  @Effect()
  convertDrawing$ = this.dataPersistence.fetch(DrawingsActionTypes.ConvertDrawing, {
    run: (action: ConvertDrawing, state: DrawingsState) => {
      return this.drawingService.convertDrawing(action.drawingId, action.filename)
        .pipe(mergeMap(estimateId => [new LoadDrawings(), new ConvertDrawingSuccess(action.drawingId)]))
    },
    onError: (action: ConvertDrawing, error) => {
      this.toastService.error('Failed to process drawing' + action.filename);
      return new ConvertDrawingError(error, action.drawingId);
    }
  });

  @Effect()
  deleteDrawing$ = this.actions$.pipe(
    ofType(DrawingsActionTypes.DeleteDrawing),
    concatMap((action: EditDrawingName) =>this.drawingService.deleteDrawing(action.drawingId).pipe(mapTo(new DeleteDrawingSuccess()))),
    catchError(err => {
      this.toastService.error('Failed to delete drawing:');
      return of(new LoadDrawings());
    })
  );

  @Effect()
  editDrawingName$ = this.actions$.pipe(
    ofType(DrawingsActionTypes.EditDrawingName),
    concatMap((action: EditDrawingName) => {
      return this.drawingService
        .updateDrawingName(action.drawingId, action.newName)
        .pipe(
          mapTo(new EditDrawingNameSuccess()),
          catchError(err => {
            this.toastService.error(
              'Failed to update the drawing name to ' + action.newName
            );
            return of(
              new EditDrawingNameError(action.drawingId, action.oldName)
            );
          })
        );
    })
  );
}
