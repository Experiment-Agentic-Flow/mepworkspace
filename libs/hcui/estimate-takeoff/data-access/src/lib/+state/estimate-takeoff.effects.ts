import { DeleteTakeoff } from './../../../../../takeoff/data-access/src/lib/+state/takeoff.actions';
import { map, take } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { Actions, createEffect, Effect, ofType } from '@ngrx/effects';
import { DataPersistence, pessimisticUpdate } from '@nrwl/angular';
import { EstimateTakeoffState } from '../..';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { EstimateTakeoffService } from '../services/estimate-takeoff.service';

@Injectable()
export class EstimateTakeoffEffects {

  constructor(
    private dataPersistence: DataPersistence<EstimateTakeoffState>,
    private actions$: Actions<EstimateTakeoffActions.EstimateTakeoffActionsUnion>,
    private estimateTakeoffService: EstimateTakeoffService
  ) {}



  @Effect()
  deleteTakeoff$ = this.dataPersistence.pessimisticUpdate(EstimateTakeoffActions.deleteTakeoff.type, {
    run: (action:ReturnType<typeof EstimateTakeoffActions.deleteTakeoff>, state: EstimateTakeoffState) => {
      return this.estimateTakeoffService.deleteTakeoffByGroupId(action.payload.drawingId, action.payload.groupId).pipe(
        map(data => {
          return  EstimateTakeoffActions.takeoffDeleted({payload:data});
        })
      );
    },
    onError: (action: ReturnType<typeof EstimateTakeoffActions.deleteTakeoff>, error) => {

      // this.logsFacade.saveLog('Error deleting takeoff: ' + error, 'error');
     // this.apiErrorRaise(error, 'DeleteTakeoff');
     return null;
    }
  });
}
