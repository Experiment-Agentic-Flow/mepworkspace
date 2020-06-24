import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { CosttypesPartialState } from './costtypes.reducer';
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
  CostTypeHardDeleteError
} from './costtypes.actions';
import { map, mapTo, mergeMap } from 'rxjs/operators';
import { CosttypeService } from '../../costtypes/services/costtypes.service';
import { CostTypeDto } from 'libs/twine-persist/src/lib/costtypes/models/dto/costtype';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable()
export class CosttypesEffects {
  @Effect()
  loadCosttypes$ = this.dataPersistence.fetch(CosttypesActionTypes.LoadCosttypes, {
    run: (action: LoadCosttypes, state: CosttypesPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return this.costTypesService.getAllCostTypes().pipe(
        map(data => {
          return new CosttypesLoaded(data);
        })
      );
    },

    onError: (action: LoadCosttypes, error) => {
      console.error('Error', error);
      return new CosttypesLoadError(error);
    }
  });

  @Effect()
  createCostType$ = this.dataPersistence.pessimisticUpdate(CosttypesActionTypes.CreateCostType, {
    run: (action: CreateCostType) => {
      return this.costTypesService.add(action.payload).pipe(mergeMap(data => [new CostTypeCreated(data)]));
    },
    onError: (action: CreateCostType, error) => {
      console.error('Error', error);
      return new CosttypesLoadError(error);
    }
  });

  @Effect()
  editCostType$ = this.dataPersistence.pessimisticUpdate(CosttypesActionTypes.CostTypeEdit, {
    run: (action: CostTypeEdit) => {
      return this.costTypesService.update<CostTypeDto>(action.payload.id, action.patch).pipe(mergeMap(data => [new CostTypeEdited(data)]));
    },
    onError: (action: CostTypeEdit, error: HttpErrorResponse) => {
      console.error('Error', error);
      return new CostTypeEditError({ id: action.payload.id, error: error });
    }
  });

  @Effect()
  deleteCostType$ = this.dataPersistence.fetch(CosttypesActionTypes.CostTypeDelete, {
    run: (action: CostTypeDelete) => {
      return this.costTypesService.delete(action.id).pipe(mapTo(new CostTypeDeleted(action.id)));
    },
    onError: (action: CostTypeDelete, error) => {
      console.error('Error', error);
      return new CostTypeDeleteError(error);
    }
  });

  @Effect()
  hardDeleteCostType$ = this.dataPersistence.fetch(CosttypesActionTypes.CostTypeHardDelete, {
    run: (action: CostTypeDelete) => {
      return this.costTypesService.hardDeleteCostType(action.id).pipe(mapTo(new CostTypeHardDeleted(action.id)));
    },
    onError: (action: CostTypeDelete, error) => {
      console.error('Error', error);
      return new CostTypeHardDeleteError(error);
    }
  });

  @Effect()
  duplicateCostType$ = this.dataPersistence.fetch(CosttypesActionTypes.DuplicateCostType, {
    run: (action: DuplicateCostType) => {
      return this.costTypesService.duplicateCostType(action.payload).pipe(mergeMap(data => [new CostTypeDuplicated(data)]));
    },
    onError: (action: DuplicateCostType, error) => {
      console.error('Error', error);
      return new CostTypeDuplicateError(error);
    }
  });

  @Effect()
  restoreCostType$ = this.dataPersistence.fetch(CosttypesActionTypes.RestoreCostType, {
    run: (action: RestoreCostType) => {
      return this.costTypesService.restore<CostTypeDto>(action.payload).pipe(mergeMap(data => [new CostTypeRestored(data)]));
    },
    onError: (action: RestoreCostType, error) => {
      console.error('Error', error);
      return new CostTypeRestoreError(error);
    }
  });

  constructor(
    private actions$: Actions,
    private costTypesService: CosttypeService,
    private dataPersistence: DataPersistence<CosttypesPartialState>
  ) { }
}
