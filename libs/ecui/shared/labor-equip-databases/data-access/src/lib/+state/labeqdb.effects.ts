import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';

import { LabEqDbsPartialState } from './labeqdb.reducer';
import {
  LoadLabEqDbs,
  LabEqDbsLoaded,
  LabEqDbsLoadError,
  LabEqDbsActionTypes,
  CreateLabEqDb,
  LabEqDbCreated,
  LabEqDbUpdate,
  LabEqDbUpdated,
  LabEqDbDelete,
  LabEqDbDeleted,
  LabEqDbDeleteError,
  LabEqDbDuplicated,
  DuplicateLabEqDb,
  LabEqDbDuplicateError,
  RestoreLabEqDb,
  LabEqDbRestored,
  LabEqDbRestoreError,
  LabEqDbUpdateError,
  LabEqDbHardDeleted,
  LabEqDbHardDeleteError
} from './labeqdb.actions';
import { catchError, map, mapTo, mergeMap, switchMap } from 'rxjs/operators';
import { HttpErrorResponse } from '@angular/common/http';
import { LabEqDbService } from '../services/labeqdb.service';
import { LabEqDbDto } from '../models/dto/labeqdbdto';
import { RatesTableService } from '../services/rates-table.service';
import * as LabEqActions from './labeqdb.actions';
import { of } from 'rxjs';
import { patch } from 'request';

@Injectable()
export class LabEqDbsEffects {

  loadLabEqDbs$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.LoadLabEqDbs),
      switchMap((_action) => {
        return this.ratesTableService.getRateTableDbs().pipe(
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
        return this.ratesTableService.createRateTableDb(_action.payload).pipe(
          map((data) => {
            return LabEqActions.LabEqDbCreated({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.LabEqDbsLoadError(error));
          })
        );
      })
    )
  );

  updateLabEqDb$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.LabEqDbUpdate),
      switchMap((_action) => {
        return this.ratesTableService.updateRateTableDb<LabEqDbDto>(_action.payload.id, _action.patch).pipe(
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
        return this.ratesTableService.deleteRateTableDb(_action.id).pipe(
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

  duplicateLabEqDb$ = createEffect(() => this.dataPersistence.fetch(LabEqDbsActionTypes.DuplicateLabEqDb, {
    run: (action: DuplicateLabEqDb) => {
      return this.labEqDbService.duplicateLabEqDb(action.payload).pipe(mergeMap(data => [new LabEqDbDuplicated(data)]));
    },
    onError: (action: DuplicateLabEqDb, error) => {
      console.error('Error', error);
      return new LabEqDbDuplicateError(error);
    }
  }));

  restoreLabEqDb$ = createEffect(() => this.dataPersistence.fetch(LabEqDbsActionTypes.RestoreLabEqDb, {
    run: (action: RestoreLabEqDb) => {
      return this.labEqDbService.restore<LabEqDbDto>(action.payload).pipe(mergeMap(data => [new LabEqDbRestored(data)]));
    },
    onError: (action: RestoreLabEqDb, error) => {
      console.error('Error', error);
      return new LabEqDbRestoreError(error);
    }
  }));

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<LabEqDbsPartialState>,
    private labEqDbService: LabEqDbService,
    private ratesTableService: RatesTableService,
  ) { }
}
