import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { TakeoffState } from './takeoff.reducer';
import {
  LoadTakeoff,
  TakeoffLoaded,
  TakeoffLoadError,
  TakeoffActionTypes,
  SaveTakeoff,
  TakeoffSaveError,
  TakeoffSaved,
  DeleteTakeoff,
  TakeoffDeleted,
  ChangeTakeoffScale,
  DeleteTakeoffError
} from './takeoff.actions';
import { TakeoffService } from '../../takeoff/services/takeoff.service';
import { map, tap } from 'rxjs/operators';
import { TakeoffDataModel, TakeoffViewModel } from '../../takeoff/models/takeoff-model';
import { CanvasObject } from '../../takeoff/interfaces/canvasObjects';
import { LogsFacade } from '@hcworkspace/logger';

@Injectable()
export class TakeoffEffects {
  @Effect()
  saveTakeoff$ = this.dataPersistence.pessimisticUpdate(TakeoffActionTypes.SaveTakeoff, {
    run: (action: SaveTakeoff, state: any) => {

      if(action.payload.secondaryPayload){
        action.payload.secondaryPayload.estimateId = state.estimates.selectedId;
      }

      const objectToSave : TakeoffDataModel = {
        groupId: action.payload.groupId,
        itemId: action.payload.itemId,
        auditType: action.payload.auditType,
        primaryPayload: JSON.stringify(action.payload.primaryPayload),
        secondaryPayload: JSON.stringify(action.payload.secondaryPayload),
      };

      return this.takeoffService.saveTakeoff(objectToSave).pipe(
        tap( _ => this.logsFacade.saveLog('Takeoff Saved.', 'success')
        ),
        map( data => {
          return new TakeoffSaved(data);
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
      return this.takeoffService.getAllTakeoffByDrawingId(action.payload).pipe(
        map ( data => {

          const unpackedData: TakeoffViewModel[] = [];
          for (const obj of data) {      //unpack array of results
            const takeoffData: CanvasObject[] = [];
            const takeoff: string[] = JSON.parse(obj.primaryPayload); //primarypayload is array of canvasObjects
            if(takeoff){
            for(const tk of takeoff) {
              const tkvalue = typeof tk === 'string' ? JSON.parse(tk) : tk // weird bug, sometimes it's not json, bug might be in canvas serializer json parse string to get CanvasObject
              takeoffData.unshift(tkvalue);
            }}
            unpackedData.unshift({
              groupId: obj.groupId,
              itemId: obj.itemId,
              auditType: 'composite',
              primaryPayload: takeoffData,
              secondaryPayload: obj.secondaryPayload ? JSON.parse(obj.secondaryPayload) : null //audit trail entry is base64 encoded string, decode with atob and json parse to get AuditTrailRecord
            });
          }

          return new TakeoffLoaded(unpackedData);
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
        map ( data => {

          const unpackedData: TakeoffViewModel[] = [];
          if(data){
            for (const obj of data) {      //unpack array of results
              const takeoffData: CanvasObject[] = [];
              const takeoff: string[] = JSON.parse(obj.primaryPayload); //primarypayload is array of canvasObjects, unpack and create array
              if(takeoff){
              for(const tk of takeoff) {
                const tkvalue = typeof tk === 'string' ? JSON.parse(tk) : tk // weird bug, sometimes it's not json, bug might be in canvas serializer json parse string to get CanvasObject
                takeoffData.unshift(tkvalue);
              }}
              unpackedData.unshift({
                groupId: obj.groupId,
                itemId: obj.itemId,
                auditType: 'composite',
                primaryPayload: takeoffData,
                secondaryPayload: obj.secondaryPayload ? JSON.parse(obj.secondaryPayload) : null //audit trail entry
              });
            }
        }

          return new TakeoffLoaded(unpackedData);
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
          return new TakeoffDeleted(action);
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
  ) {}
}
