import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { DrawingsState, Drawing } from './drawings.reducer';
import { DrawingsService } from '../services/drawings.service';
import {
  LoadDrawings,
  DrawingsLoaded,
  DrawingsLoadError,
  DrawingsActionTypes,
  ConvertDrawing,
  ConvertDrawingError
} from './drawings.actions';
import { of } from 'rxjs';
import { tap, mapTo, map } from 'rxjs/operators';

@Injectable()
export class DrawingsEffects {

  @Effect()
  loadDrawings$ = this.dataPersistence.fetch(DrawingsActionTypes.LoadDrawings, {
    run: (action: LoadDrawings, state: DrawingsState) => {
        return this.drawingService.getDrawingForEstimate(action.payload)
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
        .pipe(map(jobId => new LoadDrawings(jobId)))
    },
    onError: (action: ConvertDrawing, error) => {
      console.error('Error', error);
      return new ConvertDrawingError(error);      
    }
  });

  constructor(private dataPersistence: DataPersistence<DrawingsState>, private drawingService: DrawingsService) {}
}
