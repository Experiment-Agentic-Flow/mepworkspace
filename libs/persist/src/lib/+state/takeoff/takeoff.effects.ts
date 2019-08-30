import { Injectable } from '@angular/core';
import { Effect } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { TakeoffState, TAKEOFF_FEATURE_KEY } from './takeoff.reducer';
import {
  LoadTakeoff,
  TakeoffLoadError,
  TakeoffActionTypes,
  SaveTakeoff,
  TakeoffSaveError,
  TakeoffSaved,
  DeleteTakeoff,
  TakeoffDeleted,
  ChangeTakeoffScale,
  DeleteTakeoffError,
  TakeoffRecordsLoaded
} from './takeoff.actions';
import { TakeoffService } from './services/takeoff.service';
import { map, tap } from 'rxjs/operators';
import { TakeoffDataModel } from './models/takeoff-model';
import { LogsFacade } from '@hcworkspace/logger';

@Injectable()
export class TakeoffEffects {
  @Effect()
  saveTakeoff$ = this.dataPersistence.pessimisticUpdate(TakeoffActionTypes.SaveTakeoff, {
    run: (action: SaveTakeoff, state: any) => {

      //devnote: can have a null action.payload.secondaryPayload but it exists in state.  
      //This infers we're in the estimate and doing a delete on an existing estimate
      //and secondaryPayload cache/Map isn't yet set in the takeofffacade, so retrieve it from state
      if (!action.payload.secondaryPayload) { 
        const secondaryPayloadTargetIndex = state.takeoff.list.findIndex(x => x.itemId === action.payload.itemId);
        if (secondaryPayloadTargetIndex !== -1) { //devnote: non count or length annotations will return -1, like a shape (arrow, circle)
          action.payload.secondaryPayload = state.takeoff.list[secondaryPayloadTargetIndex].secondaryPayload;

          const quantityVar = action.counts.countedLength === 0 ? action.counts.countedCount : action.counts.countedLength;
          action.payload.secondaryPayload.quantity = quantityVar;
        }
      }

      if (action.payload.secondaryPayload) {
        action.payload.secondaryPayload.estimateId = state.estimates.selectedId;
      }

      const objectToSave: TakeoffDataModel = {
        groupId: action.payload.groupId,
        itemId: action.payload.itemId,
        auditType: action.payload.auditType,
        primaryPayload: JSON.stringify(action.payload.primaryPayload),
        secondaryPayload: JSON.stringify(action.payload.secondaryPayload),
      };

      return this.takeoffService.saveTakeoffRecords(objectToSave).pipe(
        tap(_ => this.logsFacade.saveLog('Takeoff Saved.', 'success')
        ),
        map(data => {
          return new TakeoffSaved(data, action.counts);
        })
      )
    },
    onError: (action: SaveTakeoff, error) => {
      this.logsFacade.saveLog('Error saving Takeoff', 'error');
      return new TakeoffSaveError(error);
    }
  });


  @Effect()
  loadTakeoff$ = this.dataPersistence.fetch(TakeoffActionTypes.LoadTakeoff, {
    run: (action: LoadTakeoff, state: TakeoffState) => {
      return this.takeoffService.getAllTakeoffRecordsByDrawingId(action.payload).pipe(
        map(data => {
          return new TakeoffRecordsLoaded(data);
        })
      )
    },
    onError: (action: LoadTakeoff, error) => {
      console.error('Error', error);
      return new TakeoffLoadError(error);
    }
  });


  @Effect()
  changeScale$ = this.dataPersistence.fetch(TakeoffActionTypes.ChangeTakeoffScale, {
    run: (action: ChangeTakeoffScale, state: TakeoffState) => {
      return this.takeoffService.changeTakeoffScaleByDrawingId(action.payload, action.scale).pipe(
        map(data => {
          return new TakeoffRecordsLoaded(data);
        })
      )
    },
    onError: (action: ChangeTakeoffScale, error) => {
      console.error('Error', error);
      return new TakeoffLoadError(error);
    }
  });

  @Effect()
  deleteTakeoff$ = this.dataPersistence.pessimisticUpdate(TakeoffActionTypes.DeleteTakeoff, {
    run: (action: DeleteTakeoff, state: TakeoffState) => {
      return this.takeoffService.deleteTakeoffByGroupId(action.payload.drawingId, action.payload.groupId).pipe(
        map(data => {
          this.logsFacade.saveLog(data.message, 'success');
          return new TakeoffDeleted(data);
        })
      )

    },
    onError: (action: DeleteTakeoff, error) => {
      this.logsFacade.saveLog('Error deleting takeoff: ' + error, 'error');
      return new DeleteTakeoffError(error);
    }

  });

  constructor(
    private dataPersistence: DataPersistence<TakeoffState>,
    private takeoffService: TakeoffService,
    private logsFacade: LogsFacade
  ) { }
}
