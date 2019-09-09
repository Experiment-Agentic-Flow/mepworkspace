import { TakeoffFacade } from './takeoff.facade';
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
import { HttpErrorResponse } from '@angular/common/http';

@Injectable()
export class TakeoffEffects {
  @Effect()
  saveTakeoff$ = this.dataPersistence.pessimisticUpdate(TakeoffActionTypes.SaveTakeoff, {
    run: (action: SaveTakeoff, state: any) => {

      //devnote: can have a null action.payload.secondaryPayload but it exists in state.  
      //This infers we're in the estimate and doing a delete on an existing estimate
      //and secondaryPayload cache/Map isn't yet set in the takeofffacade, so retrieve it from state
      if (!action.payload.secondaryPayload) {
        const target = state.takeoff.auditTrail.find(x => x.id === action.payload.itemId);
        if (target) {
          action.payload.secondaryPayload = target;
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
      this.apiErrorRaise(error, 'SaveTakeoff');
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
      this.apiErrorRaise(error, 'LoadTakeoff');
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
      this.apiErrorRaise(error, 'ChangeTakeoffScale');
      return new TakeoffLoadError(error);
    }
  });

  @Effect()
  deleteTakeoff$ = this.dataPersistence.pessimisticUpdate(TakeoffActionTypes.DeleteTakeoff, {
    run: (action: DeleteTakeoff, state: TakeoffState) => {
      return this.takeoffService.deleteTakeoffByGroupId(action.payload.drawingId, action.payload.groupId).pipe(
        map(data => {
          this.logsFacade.saveLogSuccess(data.message, 'success');
          return new TakeoffDeleted(data);
        })
      )

    },
    onError: (action: DeleteTakeoff, error) => {
      this.logsFacade.saveLog('Error deleting takeoff: ' + error, 'error');
      this.apiErrorRaise(error, 'DeleteTakeoff');
      return new DeleteTakeoffError(error);
    }

  });

  constructor(
    private dataPersistence: DataPersistence<TakeoffState>,
    private takeoffService: TakeoffService,
    private logsFacade: LogsFacade,
    private takeoffFacade: TakeoffFacade

  ) { }
  errorMessage = { customText: '', error: '' }

  private apiErrorRaise(error: any, action: string) {
    if (error instanceof HttpErrorResponse) {
      //Backend returns unsuccessful response codes such as 404, 500 etc.				  
      console.error('Backend returned status code: ', error.status);
      console.error('Response body:', error.message);
      this.errorMessage.customText = "Backend returned error message in action: " + action + ".";
      this.errorMessage.error = JSON.stringify(error.message);
    }
    else {
      //A client-side or network error occurred.	          
      console.error('A client-side or network error occurred: ', error.message);
      this.errorMessage.customText = "A client-side or network error occurred in action: " + action + ".";
      this.errorMessage.error = JSON.stringify(error.message);
    }
    this.takeoffFacade.raiseApiError(this.errorMessage);
  }
}
