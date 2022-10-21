import { Injectable } from '@angular/core';
import { createEffect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';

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
  WbsTypeDeleteError,
  ImportItems,
  ItemsImported,
  ItemsImportError
} from './systemwbses.actions';
import { map, mergeMap, mapTo } from 'rxjs/operators';
import { WbsTypeService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsTypeDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

@Injectable()
export class SystemwbsesEffects {
  loadSystemwbses$ = createEffect(() => this.dataPersistence.fetch(SystemwbsesActionTypes.LoadSystemwbses, {
    run: (action: LoadSystemwbses, state: SystemwbsesPartialState) => {
      return this.wbsTypesService.getWbsTypes().pipe(
        map(data => {
          return new SystemwbsesLoaded(action.payload === 'parent' ? data.filter(d => WbsTypeDto.isHierarchyWbsType(d)) : data);
        })
      );
    },
    onError: (action: LoadSystemwbses, error) => {
      console.error('Error', error);
      return new SystemwbsesLoadError(error);
    }
  }));

  createWbsTypes$ = createEffect(() => this.dataPersistence.pessimisticUpdate(SystemwbsesActionTypes.CreateWbsType, {
    run: (action: CreateWbsType) => {
      return this.wbsTypesService.addHierarchy(action.payload).pipe(mergeMap(data => [new WbsTypesSelected(data)]));
    },
    onError: (action: CreateWbsType, error) => {
      console.error('Error', error);
      return new WbsTypeCreateError(error);
    }
  }));

  updateWbsType$ = createEffect(() => this.dataPersistence.pessimisticUpdate(SystemwbsesActionTypes.UpdateWbsType, {
    run: (action: UpdateWbsType) => {
      return this.wbsTypesService.update<WbsTypeDto>(action.id, action.patch).pipe(mergeMap(data => [new WbsTypeUpdated(data)])
      );
    },
    onError: (action: UpdateWbsType, error) => {
      console.error('Error', error);
      return new WbsTypeUpdateError(error);
    }
  }));

  selectWbsTypes$ = createEffect(() => this.dataPersistence.pessimisticUpdate(SystemwbsesActionTypes.SelectWbsTypes, {
    run: (action: SelectWbsTypes) => {
      return this.wbsTypesService.getWbsTypesByRootWorkBreakDownTypeId(action.payload).pipe(map(data => new WbsTypesSelected(data)));
    },
    onError: (action: SelectWbsTypes, error) => {
      console.error('Error', error);
      return new WbsTypeCreateError(error);
    }
  }));

  deleteWbsType$ = createEffect(() => this.dataPersistence.fetch(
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
  ));

  importItems$ = createEffect(() => this.dataPersistence.pessimisticUpdate(SystemwbsesActionTypes.ImportItems, {
    run: (action: ImportItems) => {
      return this.wbsTypesService.importItems(action.rootWorkBreakDownTypeId, action.payload).pipe(map(data => new ItemsImported(data)));
    },
    onError: (action: ImportItems, error) => {
      console.error('Error', error);
      return new ItemsImportError(error);
    }
  }));

  constructor(
    private actions$: Actions,
    private wbsTypesService: WbsTypeService,
    private dataPersistence: DataPersistence<SystemwbsesPartialState>
  ) { }
}
