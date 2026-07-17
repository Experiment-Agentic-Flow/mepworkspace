import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { fetch, pessimisticUpdate } from '@ngrx/router-store/data-persistence';

import {
  LoadUnitOfMeasureAndMetadata,
  UnitOfMeasureAndMetadataLoaded,
  UnitOfMeasureAndMetadataError,
  UnitsActionTypes,
  CreateUnit,
  UnitCreated,
  UnitEdit,
  UnitEdited,
  DeleteUnit,
  UnitDeleted,
  RestoreUnit,
  UnitRestored,
} from './units.actions';
import { map, mergeMap } from 'rxjs/operators';
import { UnitService } from '../services/units.service';
import { UnitDto } from '../models/dto/unit-dto';

@Injectable()
export class UnitsEffects {
  loadUnitOfMeasureAndMetadata$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UnitsActionTypes.LoadUnitOfMeasureAndMetadata),
      fetch({
        run: (action: LoadUnitOfMeasureAndMetadata) => {
          return this.unitService.getUnitsMetaData().pipe(
            map((data) => {
              return new UnitOfMeasureAndMetadataLoaded(data);
            })
          );
        },

        onError: (action: LoadUnitOfMeasureAndMetadata, error) => {
          console.error('Error', error);
          return new UnitOfMeasureAndMetadataError({ id: undefined, message: error.error, type: 'load' });
        },
      })
    )
  );

  createUnit$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UnitsActionTypes.CreateUnit),
      pessimisticUpdate({
        run: (action: CreateUnit) => {
          return this.unitService.add(action.payload).pipe(mergeMap((data) => [new UnitCreated(data)]));
        },
        onError: (action: CreateUnit, error) => {
          console.error('Error', error);
          return new UnitOfMeasureAndMetadataError({ id: undefined, message: error.error, type: 'create' });
        },
      })
    )
  );

  editUnit$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UnitsActionTypes.UnitEdit),
      pessimisticUpdate({
        run: (action: UnitEdit) => {
          return this.unitService.update<UnitDto>(action.payload.id, action.patch).pipe(
            mergeMap((data) => {
              return [new UnitEdited(data)];
            })
          );
        },
        onError: (action: UnitEdit, error) => {
          console.error('Error', error);
          return new UnitOfMeasureAndMetadataError({ id: action.payload.id, message: error.error, type: 'edit' });
        },
      })
    )
  );

  deleteUnit$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UnitsActionTypes.DeleteUnit),
      pessimisticUpdate({
        run: (action: DeleteUnit) => {
          return this.unitService.delete(action.payload).pipe(
            mergeMap((data) => {
              return [new UnitDeleted(action.payload)];
            })
          );
        },
        onError: (action: DeleteUnit, error) => {
          console.error('Error', error);
          return new UnitOfMeasureAndMetadataError({ id: action.payload, message: error.error, type: 'delete' });
        },
      })
    )
  );

  restoreUnit$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UnitsActionTypes.RestoreUnit),
      fetch({
        run: (action: RestoreUnit) => {
          return this.unitService.restore(action.payload).pipe(mergeMap((data) => [new UnitRestored(data)]));
        },
        onError: (action: RestoreUnit, error) => {
          console.error('Error', error);
          return new UnitOfMeasureAndMetadataError({ id: action.payload, message: error.error, type: 'restore' });
        },
      })
    )
  );

  constructor(
    private unitService: UnitService,
    private actions$: Actions
  ) {}
}
