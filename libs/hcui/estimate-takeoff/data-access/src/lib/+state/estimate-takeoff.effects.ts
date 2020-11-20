import { catchError, concatMap, map } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { Actions, createEffect, Effect, ofType } from '@ngrx/effects';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { EstimateTakeoffService } from '../services/estimate-takeoff.service';
import { HttpErrorResponse } from '@angular/common/http';
import { of } from 'rxjs';

@Injectable()
export class EstimateTakeoffEffects {

  constructor(
    private estimateTakeoffService: EstimateTakeoffService,
    private actions$: Actions<EstimateTakeoffActions.EstimateTakeoffActionsUnion>,
  ) {}


  deleteTakeoff$ = createEffect(() => this.actions$.pipe(
    ofType(EstimateTakeoffActions.deleteTakeoff.type),
    concatMap(action => {
        return  this.estimateTakeoffService.deleteTakeoffByGroupId(action.payload.drawingId, action.payload.groupId).pipe(
        map(result => EstimateTakeoffActions.takeoffDeleted({payload:result}),
        catchError(error => {
         this.apiErrorRaise(error, 'DeleteTakeoff');
         return of(EstimateTakeoffActions.takeoffDeleteError({payload:error}))
        })
      )
    )})
  ));

  errorMessage = { customText: '', error: '' };

  private apiErrorRaise(error: any, action: string) {
    if (error instanceof HttpErrorResponse) {
      //Backend returns unsuccessful response codes such as 404, 500 etc.
      console.error('Backend returned status code: ', error.status);
      console.error('Response body:', error.message);
      this.errorMessage.customText = 'Backend returned error message in action: ' + action + '.';
      this.errorMessage.error = JSON.stringify(error.message);
    } else {
      //A client-side or network error occurred.
      console.error('A client-side or network error occurred: ', error.message);
      this.errorMessage.customText = 'A client-side or network error occurred in action: ' + action + '.';
      this.errorMessage.error = JSON.stringify(error.message);
    }
  }

}
