import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';
import * as fromSymbolPoints from './symbol-points.reducer';
import * as SymbolPointsActions from './symbol-points.actions';
import { SymbolPointsService } from '../../symbol-points.service';
import {catchError, tap} from 'node_modules/rxjs/operators';
import {of} from 'rxjs/internal/observable/of';
import {map, switchMap} from 'rxjs/operators';

@Injectable()
export class SymbolPointsEffects {
  loadSymbolPointIDs$ = createEffect(() => this.actions$.pipe(
    ofType(SymbolPointsActions.SymbolPointsActionTypes.loadSymbolPointIDs),
    switchMap(() => {
      return this.symbolPointsService.getSymbolPointIDs().pipe(
        map((response: any[]) => SymbolPointsActions.loadSymbolPointIDsSuccess({ payload: response['data'] })),
        catchError(() => {
          return of(SymbolPointsActions.loadSymbolPointIDsFailure())
        })
      )
    })
  ));

  loadSymbolPointIDsSuccess$ = createEffect(() => this.actions$.pipe(
    ofType(SymbolPointsActions.loadSymbolPointIDsSuccess),
    switchMap(action => {
      return this.symbolPointsService.getAllSymbolPoints(action.payload).pipe(
        map((response: any) => SymbolPointsActions.loadSymbolPointsSuccess({ payload: response.data })),
        catchError(() => {            
          return of(SymbolPointsActions.loadSymbolPointsFailure());
        })
      );
    })
  ));

  constructor(private actions$: Actions, private symbolPointsService: SymbolPointsService) {}
}
