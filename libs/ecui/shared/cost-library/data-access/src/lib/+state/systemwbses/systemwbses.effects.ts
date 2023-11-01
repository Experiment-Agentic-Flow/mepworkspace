import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch, pessimisticUpdate } from '@ngrx/router-store/data-persistence';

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
  ItemsImportError,
} from './systemwbses.actions';
import { map, mergeMap, mapTo } from 'rxjs/operators';
import { WbsTypeService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsTypeDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

@Injectable()
export class SystemwbsesEffects {
  loadSystemwbses$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SystemwbsesActionTypes.LoadSystemwbses),
      fetch({
        run: (action: LoadSystemwbses) => {
          return this.wbsTypesService.getWbsTypes().pipe(
            map((data) => {
              return new SystemwbsesLoaded(
                action.payload === 'parent' ? data.filter((d) => WbsTypeDto.isHierarchyWbsType(d)) : data
              );
            })
          );
        },
        onError: (action: LoadSystemwbses, error) => {
          console.error('Error', error);
          return new SystemwbsesLoadError(error);
        },
      })
    )
  );

  createWbsTypes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SystemwbsesActionTypes.CreateWbsType),
      pessimisticUpdate({
        run: (action: CreateWbsType) => {
          return this.wbsTypesService
            .addHierarchy(action.payload)
            .pipe(mergeMap((data) => [new WbsTypesSelected(data)]));
        },
        onError: (action: CreateWbsType, error) => {
          console.error('Error', error);
          return new WbsTypeCreateError(error);
        },
      })
    )
  );

  updateWbsType$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SystemwbsesActionTypes.UpdateWbsType),
      pessimisticUpdate({
        run: (action: UpdateWbsType) => {
          return this.wbsTypesService
            .update<WbsTypeDto>(action.id, action.patch)
            .pipe(mergeMap((data) => [new WbsTypeUpdated(data)]));
        },
        onError: (action: UpdateWbsType, error) => {
          console.error('Error', error);
          return new WbsTypeUpdateError(error);
        },
      })
    )
  );

  selectWbsTypes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SystemwbsesActionTypes.SelectWbsTypes),
      pessimisticUpdate({
        run: (action: SelectWbsTypes) => {
          return this.wbsTypesService
            .getWbsTypesByRootWorkBreakDownTypeId(action.payload)
            .pipe(map((data) => new WbsTypesSelected(data)));
        },
        onError: (action: SelectWbsTypes, error) => {
          console.error('Error', error);
          return new WbsTypeCreateError(error);
        },
      })
    )
  );

  deleteWbsType$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SystemwbsesActionTypes.DeleteWbsType),
      fetch({
        run: (action: DeleteWbsType) => {
          return this.wbsTypesService.delete(action.id).pipe(mapTo(new WbsTypeDeleted(action.id)));
        },
        onError: (action: DeleteWbsType, error) => {
          return new WbsTypeDeleteError(error);
        },
      })
    )
  );

  importItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SystemwbsesActionTypes.ImportItems),
      pessimisticUpdate({
        run: (action: ImportItems) => {
          return this.wbsTypesService
            .importItems(action.rootWorkBreakDownTypeId, action.payload)
            .pipe(map((data) => new ItemsImported(data)));
        },
        onError: (action: ImportItems, error) => {
          console.error('Error', error);
          return new ItemsImportError(error);
        },
      })
    )
  );

  constructor(private actions$: Actions, private wbsTypesService: WbsTypeService) {}
}
