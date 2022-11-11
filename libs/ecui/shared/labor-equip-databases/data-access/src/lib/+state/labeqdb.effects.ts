import { Injectable } from '@angular/core';
import { createEffect, Actions } from '@ngrx/effects';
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
import { map, mapTo, mergeMap } from 'rxjs/operators';
import { HttpErrorResponse } from '@angular/common/http';
import { LabEqDbService } from '../services/labeqdbs.service';
import { LabEqDbDto } from '../models/dto/labeqdbdto';

@Injectable()
export class LabEqDbsEffects {
  loadLabEqDbs$ = createEffect(() => this.dataPersistence.fetch(LabEqDbsActionTypes.LoadLabEqDbs, {
    run: (action: LoadLabEqDbs, state: LabEqDbsPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return this.LabEqDbsService.getAllLabEqDbs().pipe(
        map(data => {
          return new LabEqDbsLoaded(data);
        })
      );
    },

    onError: (action: LoadLabEqDbs, error) => {
      console.error('Error', error);
      return new LabEqDbsLoadError(error);
    }
  }));

  createLabEqDb$ = createEffect(() => this.dataPersistence.pessimisticUpdate(LabEqDbsActionTypes.CreateLabEqDb, {
    run: (action: CreateLabEqDb) => {
      return this.LabEqDbsService.add(action.payload).pipe(mergeMap(data => [new LabEqDbCreated(data)]));
    },
    onError: (action: CreateLabEqDb, error) => {
      console.error('Error', error);
      return new LabEqDbsLoadError(error);
    }
  }));

  updateLabEqDb$ = createEffect(() => this.dataPersistence.pessimisticUpdate(LabEqDbsActionTypes.LabEqDbUpdate, {
    run: (action: LabEqDbUpdate) => {
      return this.LabEqDbsService.update<LabEqDbDto>(action.payload.id, action.patch).pipe(mergeMap(data => [new LabEqDbUpdated(data)]));
    },
    onError: (action: LabEqDbUpdate, error: HttpErrorResponse) => {
      console.error('Error', error);
      return new LabEqDbUpdateError({ id: action.payload.id, error: error });
    }
  }));

  deleteLabEqDb$ = createEffect(() => this.dataPersistence.fetch(LabEqDbsActionTypes.LabEqDbDelete, {
    run: (action: LabEqDbDelete) => {
      return this.LabEqDbsService.delete(action.id).pipe(mapTo(new LabEqDbDeleted(action.id)));
    },
    onError: (action: LabEqDbDelete, error) => {
      console.error('Error', error);
      return new LabEqDbDeleteError(error);
    }
  }));

  hardDeleteLabEqDb$ = createEffect(() => this.dataPersistence.fetch(LabEqDbsActionTypes.LabEqDbHardDelete, {
    run: (action: LabEqDbDelete) => {
      return this.LabEqDbsService.hardDeleteLabEqDb(action.id).pipe(mapTo(new LabEqDbHardDeleted(action.id)));
    },
    onError: (action: LabEqDbDelete, error) => {
      console.error('Error', error);
      return new LabEqDbHardDeleteError(error);
    }
  }));

  duplicateLabEqDb$ = createEffect(() => this.dataPersistence.fetch(LabEqDbsActionTypes.DuplicateLabEqDb, {
    run: (action: DuplicateLabEqDb) => {
      return this.LabEqDbsService.duplicateLabEqDb(action.payload).pipe(mergeMap(data => [new LabEqDbDuplicated(data)]));
    },
    onError: (action: DuplicateLabEqDb, error) => {
      console.error('Error', error);
      return new LabEqDbDuplicateError(error);
    }
  }));

  restoreLabEqDb$ = createEffect(() => this.dataPersistence.fetch(LabEqDbsActionTypes.RestoreLabEqDb, {
    run: (action: RestoreLabEqDb) => {
      return this.LabEqDbsService.restore<LabEqDbDto>(action.payload).pipe(mergeMap(data => [new LabEqDbRestored(data)]));
    },
    onError: (action: RestoreLabEqDb, error) => {
      console.error('Error', error);
      return new LabEqDbRestoreError(error);
    }
  }));

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<LabEqDbsPartialState>,
    private LabEqDbsService: LabEqDbService
  ) { }
}
