import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { SystemwbsesPartialState } from './systemwbses.reducer';
import {
  LoadSystemwbses,
  SystemwbsesLoaded,
  SystemwbsesLoadError,
  SystemwbsesActionTypes,
  CreateWbsType,
  WbsTypeCreateError,
  WbsTypeUpdated,
  WbsTypeUpdateError,
  SelectWbsTypes,
  UpdateWbsType,
  WbsTypesSelected,
  DeleteWbsType,
  WbsTypeDeleted,
  WbsTypeDeleteError
} from './systemwbses.actions';
import { map, mergeMap, mapTo } from 'rxjs/operators';
import { WbsTypeService } from '../../wbses/services/wbstype.service';
import { WbsTypeDto } from 'libs/twine-persist/src/lib/wbses/models/dto/wbstype';

@Injectable()
export class SystemwbsesEffects {
  @Effect()
  loadSystemwbses$ = this.dataPersistence.fetch(SystemwbsesActionTypes.LoadSystemwbses, {
    run: (action: LoadSystemwbses, state: SystemwbsesPartialState) => {
      return this.wbsTypesService.getWbsTypes().pipe(
        map(data => {
          return new SystemwbsesLoaded(action.payload === 'parent' ? data.filter(d => d.parentWorkBreakDownTypeId == null) : data);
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
      return this.wbsTypesService.addHierarchy(action.payload).pipe(mergeMap(data => [new WbsTypesSelected(data)]));
    },
    onError: (action: CreateWbsType, error) => {
      console.error('Error', error);
      return new WbsTypeCreateError(error);
    }
  });

  @Effect()
  updateWbsType$ = this.dataPersistence.pessimisticUpdate(SystemwbsesActionTypes.UpdateWbsType, {
    run: (action: UpdateWbsType) => {
      return this.wbsTypesService.update<WbsTypeDto>(action.id, action.patch).pipe(mergeMap(data => [new WbsTypeUpdated(data)])
      );
    },
    onError: (action: UpdateWbsType, error) => {
      console.error('Error', error);
      return new WbsTypeUpdateError(error);
    }
  });

  @Effect()
  selectWbsTypes$ = this.dataPersistence.pessimisticUpdate(SystemwbsesActionTypes.SelectWbsTypes, {
    run: (action: SelectWbsTypes) => {
      return this.wbsTypesService.getWbsTypesByRootWorkBreakDownTypeId(action.payload).pipe(map(data => new WbsTypesSelected(data)));
    },
    onError: (action: SelectWbsTypes, error) => {
      console.error('Error', error);
      return new WbsTypeCreateError(error);
    }
  });

  @Effect()
  deleteWbsType$ = this.dataPersistence.fetch(
    SystemwbsesActionTypes.DeleteWbsType,
    {
      run: (action: DeleteWbsType) => {
        return this.wbsTypesService.delete(action.id).pipe(
          mapTo(new WbsTypeDeleted(action.id))
        )
      },
      onError: (action: DeleteWbsType, error) => {
        return new WbsTypeDeleteError(error);
      }
    }
  );

  constructor(
    private actions$: Actions,
    private wbsTypesService: WbsTypeService,
    private dataPersistence: DataPersistence<SystemwbsesPartialState>
  ) { }
}
