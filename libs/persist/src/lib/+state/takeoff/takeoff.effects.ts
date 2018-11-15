import { ToastService } from '@hcworkspace/toast';
import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { TakeoffState, TakeoffAnnotation } from './takeoff.reducer';
import {
  LoadTakeoff,
  TakeoffLoaded,
  TakeoffLoadError,
  TakeoffActionTypes,
  SaveTakeoff,
  TakeoffSaveError,
  TakeoffSaved,
  DeleteAllTakeoff,
  AllTakeoffsDeleted
} from './takeoff.actions';
import { TakeoffService } from '../../takeoff/services/takeoff.service';
import { map, tap } from 'rxjs/operators';

@Injectable()
export class TakeoffEffects {
  @Effect()
  saveTakeoff$ = this.dataPersistence.pessimisticUpdate(TakeoffActionTypes.SaveTakeoff, {
    run: (action: SaveTakeoff, state: TakeoffState) => {
      return this.takeoffService.saveTakeoff(action.payload).pipe(
        tap( _ => this.toast.success('Object saved event')
        ),
        map( data => {
          return new TakeoffSaved(data);
        })
      )
    },
    onError: (action: SaveTakeoff, error) => {
      this.toast.error('Error saving Object (takeoff)');
      return new TakeoffSaveError(error);
    }
  });


  @Effect()
  loadTakeoff$ = this.dataPersistence.fetch(TakeoffActionTypes.LoadTakeoff, {
    run: (action: LoadTakeoff, state: TakeoffState) => {
      return this.takeoffService.getAllTakeoffByDrawingId(action.payload).pipe(
        map ( data => {
          return new TakeoffLoaded(data);
        })
      )
    },
    onError: (action: LoadTakeoff, error) => {
      console.error('Error', error);
      return new TakeoffLoadError(error);
    }
  });

  @Effect()
  deleteAllTakeoffs$ = this.dataPersistence.pessimisticUpdate(TakeoffActionTypes.DeleteAllTakeoff, {
    run: (action: DeleteAllTakeoff, state: TakeoffState) => {
      return this.takeoffService.deleteAllTakeoffByIds(action.payload.drawingId, action.payload.takeoffIds).pipe(
        map(data => {
          return new AllTakeoffsDeleted(data);
        })
      )

    },
    onError: (action: DeleteAllTakeoff, error) => {
      this.toast.error('Error saving Object (takeoff)');
      return new TakeoffSaveError(error);
    }

  });

  constructor(
    // private actions$: Actions,
    private dataPersistence: DataPersistence<TakeoffState>,
    private takeoffService: TakeoffService,
    private toast: ToastService
  ) {}
}
