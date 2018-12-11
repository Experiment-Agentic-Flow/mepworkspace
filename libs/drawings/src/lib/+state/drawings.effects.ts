import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { DrawingsState } from './drawings.reducer';
import { DrawingsService } from '../services/drawings.service';
import { map, concatMap, skip, catchError, mergeMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { ToastService } from '@hcworkspace/toast';
import {
  LoadDrawings,
  DrawingsLoaded,
  DrawingsLoadError,
  DrawingsActionTypes,
  ConvertDrawing,
  ConvertDrawingError,
  EditDrawingName,
  EditDrawingNameError,
  EditDrawingScale,
  EditDrawingScaleError,
  LoadDrawingScales,
  DrawingScalesLoaded,
  DrawingScalesLoadError,
  LoadUnitsOfMeasurement,
  UnitsOfMeasurementLoadError,
  UnitsOfMeasurementLoaded,
  ConvertDrawingSuccess
} from './drawings.actions';
import { ScalesService } from '../services/scales.service';


@Injectable()
export class DrawingsEffects {

  @Effect()
  loadDrawings$ = this.dataPersistence.fetch(DrawingsActionTypes.LoadDrawings, {
    run: (action: LoadDrawings, state: DrawingsState) => {
        return this.drawingService.getDrawingsForEstimate(action.estimateId)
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
        .pipe(mergeMap(estimateId => [new LoadDrawings(estimateId), new ConvertDrawingSuccess(action.drawingId)]))
    },
    onError: (action: ConvertDrawing, error) => {
      console.error('Error', error);
      return new ConvertDrawingError(error);
    }
  });

  @Effect()
  editDrawingName$ = this.actions$.pipe(
    ofType(DrawingsActionTypes.EditDrawingName),
    concatMap((action: EditDrawingName) => {
      return this.drawingService.updateDrawingName(action.drawingId, action.newName).pipe(
        skip(1), // ignore the OK response but still return an error observable if necessary.
        catchError(err => {
          this.toastService.error('Failed to update the drawing name to ' + action.newName);
          return of(new EditDrawingNameError(action.drawingId, action.oldName));
        }),
      );
    })
  );

  @Effect()
  editDrawingScale$ = this.actions$.pipe(
    ofType(DrawingsActionTypes.EditDrawingScale),
    concatMap((action: EditDrawingScale) => {
      return this.drawingService.updateDrawingScale(action.drawingId, action.newScale).pipe(
        skip(1), // ignore the OK response but still return an error observable if necessary.
        catchError(err => {
          this.toastService.error('Failed to update the drawing name to ' + action.newScale);
          return of(new EditDrawingScaleError(action.drawingId, action.oldScale));
        }),
      );
    })
  );

  @Effect()
  loadDrawingScales$ = this.dataPersistence.fetch(DrawingsActionTypes.LoadDrawingScales, {
    run: (action: LoadDrawingScales, state: DrawingsState) => {
        return this.scalesService.getScalesForTenant()
                                  .map(data => new DrawingScalesLoaded(data));
    },
    onError: (action: LoadDrawingScales, error) => {
      console.error('Error', error);
      return new DrawingScalesLoadError(error);
    }
  });


  // @Effect()
  // loadUnitsOfMeasurement$ = this.dataPersistence.fetch(DrawingsActionTypes.LoadUnitsOfMeasurement, {
  //   run: (action: LoadUnitsOfMeasurement, state: DrawingsState) => {
  //       return this.scalesService.getScalesForTenant()
  //                                 .map(data => new UnitsOfMeasurementLoaded(data));
  //   },
  //   onError: (action: LoadUnitsOfMeasurement, error) => {
  //     console.error('Error', error);
  //     return new UnitsOfMeasurementLoadError(error);
  //   }
  // });

  constructor(
    private dataPersistence: DataPersistence<DrawingsState>,
    private drawingService: DrawingsService,
    private scalesService: ScalesService,
    private actions$: Actions,
    private toastService: ToastService) {}
}
