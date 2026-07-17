import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch, pessimisticUpdate } from '@ngrx/router-store/data-persistence';

import {
  LoadCosttypes,
  CosttypesLoaded,
  CosttypesLoadError,
  CosttypesActionTypes,
  CreateCostType,
  CostTypeCreated,
  CostTypeEdit,
  CostTypeEdited,
  CostTypeDelete,
  CostTypeDeleted,
  CostTypeDeleteError,
  CostTypeDuplicated,
  DuplicateCostType,
  CostTypeDuplicateError,
  RestoreCostType,
  CostTypeRestored,
  CostTypeRestoreError,
  CostTypeEditError,
  CostTypeHardDeleted,
  CostTypeHardDeleteError,
} from './costtypes.actions';
import { map, mapTo, mergeMap } from 'rxjs/operators';
import { HttpErrorResponse } from '@angular/common/http';
import { CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/model';
import { CosttypeService } from '../services/costtypes.service';

@Injectable()
export class CosttypesEffects {
  loadCosttypes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CosttypesActionTypes.LoadCosttypes),
      fetch({
        run: (action: LoadCosttypes) => {
          // Your custom REST 'load' logic goes here. For now just return an empty list...
          return this.costTypesService.getAllCostTypes().pipe(
            map((data) => {
              return new CosttypesLoaded(data);
            })
          );
        },

        onError: (action: LoadCosttypes, error) => {
          console.error('Error', error);
          return new CosttypesLoadError(error);
        },
      })
    )
  );

  createCostType$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CosttypesActionTypes.CreateCostType),
      pessimisticUpdate({
        run: (action: CreateCostType) => {
          return this.costTypesService.add(action.payload).pipe(mergeMap((data) => [new CostTypeCreated(data)]));
        },
        onError: (action: CreateCostType, error) => {
          console.error('Error', error);
          return new CosttypesLoadError(error);
        },
      })
    )
  );

  editCostType$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CosttypesActionTypes.CostTypeEdit),
      pessimisticUpdate({
        run: (action: CostTypeEdit) => {
          return this.costTypesService
            .update<CostTypeDto>(action.payload.id, action.patch)
            .pipe(mergeMap((data) => [new CostTypeEdited(data)]));
        },
        onError: (action: CostTypeEdit, error: HttpErrorResponse) => {
          console.error('Error', error);
          return new CostTypeEditError({ id: action.payload.id, error: error });
        },
      })
    )
  );

  deleteCostType$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CosttypesActionTypes.CostTypeDelete),
      pessimisticUpdate({
        run: (action: CostTypeDelete) => {
          return this.costTypesService.delete(action.id).pipe(mapTo(new CostTypeDeleted(action.id)));
        },
        onError: (action: CostTypeDelete, error) => {
          console.error('Error', error);
          return new CostTypeDeleteError(error);
        },
      })
    )
  );

  hardDeleteCostType$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CosttypesActionTypes.CostTypeHardDelete),
      fetch({
        run: (action: CostTypeDelete) => {
          return this.costTypesService.hardDeleteCostType(action.id).pipe(mapTo(new CostTypeHardDeleted(action.id)));
        },
        onError: (action: CostTypeDelete, error) => {
          console.error('Error', error);
          return new CostTypeHardDeleteError(error);
        },
      })
    )
  );

  duplicateCostType$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CosttypesActionTypes.DuplicateCostType),
      fetch({
        run: (action: DuplicateCostType) => {
          return this.costTypesService
            .duplicateCostType(action.payload)
            .pipe(mergeMap((data) => [new CostTypeDuplicated(data)]));
        },
        onError: (action: DuplicateCostType, error) => {
          console.error('Error', error);
          return new CostTypeDuplicateError(error);
        },
      })
    )
  );

  restoreCostType$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CosttypesActionTypes.RestoreCostType),
      fetch({
        run: (action: RestoreCostType) => {
          return this.costTypesService
            .restore<CostTypeDto>(action.payload)
            .pipe(mergeMap((data) => [new CostTypeRestored(data)]));
        },
        onError: (action: RestoreCostType, error) => {
          console.error('Error', error);
          return new CostTypeRestoreError(error);
        },
      })
    )
  );

  constructor(
    private actions$: Actions,
    private costTypesService: CosttypeService
  ) {}
}
