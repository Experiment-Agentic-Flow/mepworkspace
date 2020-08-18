import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { DrawingsState } from './drawings.reducer';
import { DrawingsService } from '../services/drawings.service';
import { concatMap, skip, catchError, mergeMap, mapTo, map, take } from 'rxjs/operators';
import { of } from 'rxjs';
import { ToastService } from '@hcworkspace/utils-common';
import {
  LoadDrawings,
  DrawingsLoaded,
  DrawingsLoadError,
  DrawingsActionTypes,
  ConvertDrawing,
  ConvertDrawingError,
  DeleteDrawingSuccess,
  EditDrawingName,
  EditDrawingNameError,
  ConvertDrawingSuccess,
  EditDrawingScale,
  EditDrawingScaleError,
  DrawingScalesLoaded,
  LoadDrawingScales,
  DrawingScalesLoadError,
  EditDrawingOrder,
  EditDrawingOrderError,
  SaveCalibratedDrawingScale,
  CalibratedScaleSaved,
  EditDrawingRotation,
  EditDrawingRotationError,
  SaveCalibratedDrawingScaleError
} from './drawings.actions';
import { ScalesService } from '../services/scales.service';
import { StateService } from '../application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class DrawingsEffects {
  constructor(
    private dataPersistence: DataPersistence<DrawingsState>,
    private drawingService: DrawingsService,
    private actions$: Actions,
    private toastService: ToastService,
    private scalesService: ScalesService,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {}

  @Effect()
  loadDrawings$ = this.dataPersistence.fetch(DrawingsActionTypes.LoadDrawings, {
    run: (action: LoadDrawings, state: DrawingsState) => {
      return this.stateService.selectedEstimateId$.pipe(
        take(1),
        concatMap(estimateId => this.drawingService.getDrawingsForEstimate(estimateId).pipe(map(data => {
          data = data.map(d => {
            d.isDigitalDrawing = true;
            return d;
          });

          data.push(<any>{
            id: estimateId,
            estimateId,
            name: this.translocoService.translate('ticksheet.noDrawing'),
            imagePath: 'data:image/svg+xml;utf8,%3Csvg xmlns="http://www.w3.org/2000/svg"%3E%3C/svg%3E',
            isDigitalDrawing: false,
            order: 1000000 });

          return new DrawingsLoaded(data);
        })))
      );
    },
    onError: (action: LoadDrawings, error) => {
      this.toastService.error(this.translocoService.translate('drawings.loadDrawings'));
      return new DrawingsLoadError(error);
    }
  });

  @Effect()
  convertDrawing$ = this.dataPersistence.fetch(DrawingsActionTypes.ConvertDrawing, {
    run: (action: ConvertDrawing, state: DrawingsState) => {
      return this.drawingService.convertDrawing(action.convertId, action.filename, action.estimateId)
        .pipe(mergeMap(() => [new LoadDrawings(), new ConvertDrawingSuccess(action.convertId)]))
    },
    onError: (action: ConvertDrawing, error) => {
      this.toastService.error(this.translocoService.translate('drawings.convertDrawing') + action.filename);
      return new ConvertDrawingError(error, action.convertId);
    }
  });

  @Effect()
  deleteDrawing$ = this.actions$.pipe(
    ofType<EditDrawingName>(DrawingsActionTypes.DeleteDrawing),
    concatMap((action) =>this.drawingService.deleteDrawing(action.drawingId).pipe(mapTo(new DeleteDrawingSuccess()))),
    catchError(err => {
      this.toastService.error(this.translocoService.translate('drawings.deleteDrawingError'));
      return of(new LoadDrawings());
    })
  );

  @Effect()
  editDrawingName$ = this.actions$.pipe(
    ofType<EditDrawingName>(DrawingsActionTypes.EditDrawingName),
    concatMap((action) => {
      return this.drawingService
        .updateDrawingName(action.drawingId, action.newName)
        .pipe(
          skip(1),
          catchError(err => {
            this.toastService.error(this.translocoService.translate('drawings.editDrawingName') + action.newName);
            return of(new EditDrawingNameError(action.drawingId, action.oldName));
          })
        );
    })
  );

  @Effect()
  editDrawingOrder$ = this.actions$.pipe(
    ofType<EditDrawingOrder>(DrawingsActionTypes.EditDrawingOrder),
    concatMap((action) => {
      return this.drawingService.updateDrawingOrder(action.id, action.newValue).pipe(
        skip(1),
        catchError(err => {
          this.toastService.error(this.translocoService.translate('drawings.editDrawingOrder'));
          return of(new EditDrawingOrderError(action.id, action.oldValue));
        })
      )
    })
  );

  @Effect()
  editDrawingScale$ = this.actions$.pipe(
    ofType<EditDrawingScale>(DrawingsActionTypes.EditDrawingScale),
    concatMap((action) => {
      return this.drawingService.updateDrawingScale(action.drawingId, action.newScale).pipe(
        skip(1), // ignore the OK response but still return an error observable if necessary.
        catchError(err => {
          this.toastService.error(this.translocoService.translate('drawings.editDrawingScale') + action.newScale);
          return of(new EditDrawingScaleError(action.drawingId, action.oldScale));
        }),
      );
    })
  );

  @Effect()
  editDrawingRotation$ = this.actions$.pipe(
    ofType<EditDrawingRotation>(DrawingsActionTypes.EditDrawingRotation),
    concatMap((action) => {
      return this.drawingService.updateDrawingRotation(action.drawingId, action.newRotation).pipe(
        skip(1), // ignore the OK response but still return an error observable if necessary.
        catchError(err => {
          this.toastService.error(this.translocoService.translate('drawings.editDrawingRotation') + action.newRotation);
          return of(new EditDrawingRotationError(action.drawingId, action.oldRotation));
        }),
      );
    })
  );

  @Effect()
  loadDrawingScales$ = this.dataPersistence.fetch(DrawingsActionTypes.LoadDrawingScales, {
    run: (action: LoadDrawingScales, state: any) => {
      const isMetric: boolean = state.estimates.estimateList.find(x => x.id === state.estimates.selectedId).measurementSystem.startsWith("Metric");
      const selectedDrawingId = state.drawings.selectedId;
        return this.scalesService.getScalesForTenant(isMetric, selectedDrawingId)
          .pipe(map(data => new DrawingScalesLoaded(data)));
    },
    onError: (action: LoadDrawingScales, error) => {
      console.error('Error', error);
      return new DrawingScalesLoadError(error);
    }
  });

  @Effect()
  saveCalibratedDrawingScales$ = this.dataPersistence.fetch(DrawingsActionTypes.SaveCalibratedDrawingScale, {
    run: (action: SaveCalibratedDrawingScale, state: DrawingsState) => {
        return this.scalesService.saveScale(action.calibratedScale)
                                  .pipe(map(data => new CalibratedScaleSaved(data)));
    },
    onError: (action: SaveCalibratedDrawingScale, error) => {
      console.error('Error', error);
      return new SaveCalibratedDrawingScaleError(error);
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


}
