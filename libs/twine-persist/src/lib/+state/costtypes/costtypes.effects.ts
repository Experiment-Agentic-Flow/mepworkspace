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
  CostTypeDuplicateError
} from './costtypes.actions';
import { map, mapTo, mergeMap } from 'rxjs/operators';
import { CosttypeService } from '../../costtypes/services/costtypes.service';

@Injectable()
export class CosttypesEffects {
  @Effect()
  loadCosttypes$ = this.dataPersistence.fetch(CosttypesActionTypes.LoadCosttypes, {
    run: (action: LoadCosttypes, state: CosttypesPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return this.costTypesService.getAllCosttypes().pipe(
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
      return this.costTypesService.createCostType(action.payload).pipe(mergeMap(data => [new CostTypeCreated(data)]));
    },
    onError: (action: CreateCostType, error) => {
      console.error('Error', error);
      return new CosttypesLoadError(error);
    }
  });

  @Effect()
  editCostType$ = this.dataPersistence.pessimisticUpdate(CosttypesActionTypes.CostTypeEdit, {
    run: (action: CostTypeEdit) => {
      return this.costTypesService.editCostType(action.payload.id, action.payload.costtype).pipe(mergeMap(data => [new CostTypeEdited
        (data)]));
    },
    onError: (action: CostTypeEdit, error) => {
      console.error('Error', error);
      return new CosttypesLoadError(error);
    }
  });

  @Effect()
  deleteCostType$ = this.dataPersistence.fetch(CosttypesActionTypes.CostTypeDelete, {
    run: (action: CostTypeDelete) => {
      return this.costTypesService.deleteCostType(action.id).pipe(mapTo(new CostTypeDeleted(action.id)));
    },
    onError: (action: CostTypeDelete, error) => {
      console.error('Error', error);
      return new CostTypeDeleteError(error);
    }
  });

  @Effect()
  duplicateCostType$ = this.dataPersistence.fetch(CosttypesActionTypes.DuplicateCostType, {
    run: (action: DuplicateCostType) => {
      return this.costTypesService.duplicateCostType(action.payload).pipe(mapTo(new CostTypeDuplicated()));
    },
    onError: (action: DuplicateCostType, error) => {
      console.error('Error', error);
      return new CostTypeDuplicateError(error);
    }
  });

  constructor(
    private actions$: Actions,
    private costTypesService: CosttypeService,
    private dataPersistence: DataPersistence<CosttypesPartialState>
  ) {}
}
