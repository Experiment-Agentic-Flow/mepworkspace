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
  ConvertDrawing
} from './drawings.actions';
import { of } from 'rxjs';
import { tap, mapTo } from 'rxjs/operators';

@Injectable()
export class DrawingsEffects {

  @Effect()
  loadDrawings$ = this.dataPersistence.fetch(DrawingsActionTypes.LoadDrawings, {
    run: (action: LoadDrawings, state: DrawingsState) => {
        return this.drawingService.getDrawingByJob("02786f7c-e52f-432c-a808-2e9b1786c813")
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
      console.log('Convert drawing.');
      return this.drawingService.convertDrawing(action.drawingId, action.filename)
        .pipe(mapTo(new LoadDrawings()), tap(_ => 'loaded'));
    },
    onError: (action: ConvertDrawing, error) => {
      console.error('Error', error);
      return new DrawingsLoadError(error);      
    }
  });

  constructor(private dataPersistence: DataPersistence<DrawingsState>, private drawingService: DrawingsService) {}
}
