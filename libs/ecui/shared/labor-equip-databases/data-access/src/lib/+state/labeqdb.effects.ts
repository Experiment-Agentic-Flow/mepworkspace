import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { catchError, map, mapTo, mergeMap, switchMap } from 'rxjs/operators';
import { LabEqDbDto } from '../models/dto/labeqdbdto';
import { DatabaseService } from '../services/databases.service';
import * as LabEqActions from './labeqdb.actions';
import { of } from 'rxjs';

@Injectable()
export class LabEqDbsEffects {

  loadLabEqDbs$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.LoadLabEqDbs),
      switchMap((_action) => {
        return this.databaseService.getRateTableDbs().pipe(
          map((data) => {
            return LabEqActions.LabEqDbsLoaded({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.LabEqDbsLoadError(error));
          })
        );
      })
    )
  );

  createLabEqDb$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.CreateLabEqDb),
      switchMap((_action) => {
        return this.databaseService.createRateTableDb(_action.payload).pipe(
          map((data) => {
            return LabEqActions.LabEqDbCreated({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.LabEqDbCreateError(error));
          })
        );
      })
    )
  );

  updateLabEqDb$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.LabEqDbUpdate),
      switchMap((_action) => {
        return this.databaseService.updateRateTableDb<LabEqDbDto>(_action.payload.id, _action.patch).pipe(
          map((data) => {
            return LabEqActions.LabEqDbUpdated({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.LabEqDbUpdateError(error));
          })
        );
      })
    )
  );

  deleteLabEqDb$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.LabEqDbDelete),
      switchMap((_action) => {
        return this.databaseService.deleteRateTableDb(_action.id).pipe(
          map((data) => {
            return LabEqActions.LabEqDbDeleted({ id: _action.id });
          }),
          catchError((error) => {
            return of(LabEqActions.LabEqDbDeleteError(error));
          })
        );
      })
    )
  );

  constructor(
    private actions$: Actions,
    private databaseService: DatabaseService,
  ) { }
}
