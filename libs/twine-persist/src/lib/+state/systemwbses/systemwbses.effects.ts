import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { SystemwbsesPartialState } from './systemwbses.reducer';
import {
  LoadSystemwbses,
  SystemwbsesLoaded,
  SystemwbsesLoadError,
  SystemwbsesActionTypes,
  WbsTypeCreated,
  CreateWbsType,
  WbsTypeCreateError
} from './systemwbses.actions';
import { map, mergeMap } from 'rxjs/operators';
import { WbsTypeService } from '../../wbses/services/wbstype.service';

@Injectable()
export class SystemwbsesEffects {
  @Effect()
  loadSystemwbses$ = this.dataPersistence.fetch(SystemwbsesActionTypes.LoadSystemwbses, {
    run: (action: LoadSystemwbses, state: SystemwbsesPartialState) => {
      return this.wbsTypesService.getWbsTypes().pipe(
        map(data => {
          let wbsTypeParent = data.filter(p => p.parentWorkBreakDownTypeId == null);
          return new SystemwbsesLoaded(wbsTypeParent);
        })
      );
    },

    onError: (action: LoadSystemwbses, error) => {
      console.error('Error', error);
      return new SystemwbsesLoadError(error);
    }
  });

  @Effect()
  createWbsTypes$ = this.dataPersistence.pessimisticUpdate(SystemwbsesActionTypes.CreateWbsType, {
    run: (action: CreateWbsType) => {
      return this.wbsTypesService.addHierarchy(action.payload).pipe(mergeMap(data => [new WbsTypeCreated(data)]));
    },
    onError: (action: CreateWbsType, error) => {
      console.error('Error', error);
      return new WbsTypeCreateError(error);
    }
  });

  constructor(
    private actions$: Actions,
    private wbsTypesService: WbsTypeService,
    private dataPersistence: DataPersistence<SystemwbsesPartialState>
  ) {}
}
