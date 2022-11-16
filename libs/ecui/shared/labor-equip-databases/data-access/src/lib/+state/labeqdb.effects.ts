import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch, pessimisticUpdate } from '@nrwl/angular';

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
import { map, mapTo, mergeMap } from 'rxjs/operators';
import { HttpErrorResponse } from '@angular/common/http';
import { LabEqDbService } from '../services/labeqdb.service';
import { LabEqDbDto } from '../models/dto/labeqdbdto';

@Injectable()
export class LabEqDbsEffects {
  loadLabEqDbs$ = createEffect(() => this.actions$.pipe(
    ofType(LabEqDbsActionTypes.LoadLabEqDbs),
    fetch({
      run: (action: LoadLabEqDbs, state: LabEqDbsPartialState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.labEqDbService.getAllLabEqDbs().pipe(
          map(data => {
            return new LabEqDbsLoaded(data);
          })
        );
      },

      onError: (action: LoadLabEqDbs, error) => {
        console.error('Error', error);
        return new LabEqDbsLoadError(error);
      }
    })
  ));

  createLabEqDb$ = createEffect(() => this.actions$.pipe(
    ofType(LabEqDbsActionTypes.CreateLabEqDb),
    pessimisticUpdate({
      run: (action: CreateLabEqDb) => {
        return this.labEqDbService.add(action.payload).pipe(mergeMap(data => [new LabEqDbCreated(data)]));
      },
      onError: (action: CreateLabEqDb, error) => {
        console.error('Error', error);
        return new LabEqDbsLoadError(error);
      }
    })
  ));

  updateLabEqDb$ = createEffect(() => this.actions$.pipe(
    ofType(LabEqDbsActionTypes.LabEqDbUpdate),
    pessimisticUpdate({
      run: (action: LabEqDbUpdate) => {
        return this.labEqDbService.update<LabEqDbDto>(action.payload.id, action.patch).pipe(mergeMap(data => [new LabEqDbUpdated(data)]));
      },
      onError: (action: LabEqDbUpdate, error: HttpErrorResponse) => {
        console.error('Error', error);
        return new LabEqDbUpdateError({ id: action.payload.id, error: error });
      }
    })
  ));

  deleteLabEqDb$ = createEffect(() => this.actions$.pipe(
    ofType(LabEqDbsActionTypes.LabEqDbDelete),
    fetch({
      run: (action: LabEqDbDelete) => {
        return this.labEqDbService.delete(action.id).pipe(mapTo(new LabEqDbDeleted(action.id)));
      },
      onError: (action: LabEqDbDelete, error) => {
        console.error('Error', error);
        return new LabEqDbDeleteError(error);
      }
    })
  ));

  hardDeleteLabEqDb$ = createEffect(() => this.actions$.pipe(
    ofType(LabEqDbsActionTypes.LabEqDbHardDelete),
    fetch({
      run: (action: LabEqDbDelete) => {
        return this.labEqDbService.hardDeleteLabEqDb(action.id).pipe(mapTo(new LabEqDbHardDeleted(action.id)));
      },
      onError: (action: LabEqDbDelete, error) => {
        console.error('Error', error);
        return new LabEqDbHardDeleteError(error);
      }
    })
  ));

  duplicateLabEqDb$ = createEffect(() => this.actions$.pipe(
    ofType(LabEqDbsActionTypes.DuplicateLabEqDb),
    fetch({
      run: (action: DuplicateLabEqDb) => {
        return this.labEqDbService.duplicateLabEqDb(action.payload).pipe(mergeMap(data => [new LabEqDbDuplicated(data)]));
      },
      onError: (action: DuplicateLabEqDb, error) => {
        console.error('Error', error);
        return new LabEqDbDuplicateError(error);
      }
    })
  ));

  restoreLabEqDb$ = createEffect(() => this.actions$.pipe(
    ofType(LabEqDbsActionTypes.RestoreLabEqDb),
    fetch({
      run: (action: RestoreLabEqDb) => {
        return this.labEqDbService.restore<LabEqDbDto>(action.payload).pipe(mergeMap(data => [new LabEqDbRestored(data)]));
      },
      onError: (action: RestoreLabEqDb, error) => {
        console.error('Error', error);
        return new LabEqDbRestoreError(error);
      }
    })
  ));

  constructor(
    private actions$: Actions,
    private labEqDbService: LabEqDbService
  ) { }
}
