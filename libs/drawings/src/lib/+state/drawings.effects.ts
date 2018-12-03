import { Injectable } from '@angular/core';
import { Effect } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { DrawingsState } from './drawings.reducer';
import { DrawingsService } from '../services/drawings.service';
import {
  LoadDrawings,
  DrawingsLoaded,
  DrawingsLoadError,
  DrawingsActionTypes,
  ConvertDrawing,
  ConvertDrawingError,
  DeleteDrawing,
  DrawingDeleted,
  DeleteDrawingError
} from './drawings.actions';
import { map } from 'rxjs/operators';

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
        .pipe(map(jobId => new LoadDrawings(jobId)))
    },
    onError: (action: ConvertDrawing, error) => {
      console.error('Error', error);
      return new ConvertDrawingError(error);      
    }
  });

  @Effect()
  deleteDrawing$ = this.dataPersistence.optimisticUpdate(DrawingsActionTypes.DeleteDrawing, {
    run: (action: DeleteDrawing, state: DrawingsState) => {
      return this.drawingService.deleteDrawing(action.drawingId);

    },
    undoAction: (action: DeleteDrawing, error) => {
      return new DeleteDrawingError(action.drawingId,error);
    }
  });
  
  @Effect()
  deleteDrawingError$ = this.dataPersistence.pessimisticUpdate(DrawingsActionTypes.DeleteDrawingError, {
    
  });


  constructor(private dataPersistence: DataPersistence<DrawingsState>, private drawingService: DrawingsService) {}
}
