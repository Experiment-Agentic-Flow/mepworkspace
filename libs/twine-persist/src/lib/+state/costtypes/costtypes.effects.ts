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
  CostTypeEdited
} from './costtypes.actions';
import { map, mergeMap } from 'rxjs/operators';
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

  constructor(
    private actions$: Actions,
    private costTypesService: CosttypeService,
    private dataPersistence: DataPersistence<CosttypesPartialState>
  ) {}
}
