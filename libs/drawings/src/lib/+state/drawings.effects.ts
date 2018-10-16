import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { DrawingsState } from './drawings.reducer';
import { DrawingsService } from '../services/drawings.service';
import {
  LoadDrawings,
  DrawingsLoaded,
  DrawingsLoadError,
  DrawingsActionTypes
} from './drawings.actions';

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

  constructor(private dataPersistence: DataPersistence<DrawingsState>, private drawingService: DrawingsService) {}
}
