import { Injectable } from '@angular/core';
import { createEffect } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';

import { UnitsPartialState } from './units.reducer';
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
  UnitRestored
} from './units.actions';
import { map, mergeMap } from 'rxjs/operators';
import { UnitService } from '../services/units.service';
import { UnitDto } from '@hcworkspace/ecui/shared/units/data-access';

@Injectable()
export class UnitsEffects {
  loadUnitOfMeasureAndMetadata$ = createEffect(() => this.dataPersistence.fetch(UnitsActionTypes.LoadUnitOfMeasureAndMetadata, {
    run: (action: LoadUnitOfMeasureAndMetadata, state: UnitsPartialState) => {
      return this.unitService.getUnitsMetaData().pipe(
        map(data => {
          return new UnitOfMeasureAndMetadataLoaded(data);
        })
      );
    },

    onError: (action: LoadUnitOfMeasureAndMetadata, error) => {
      console.error('Error', error);
      return new UnitOfMeasureAndMetadataError({ id: undefined, message: error.error, type: 'load' });
    }
  }));

  createUnit$ = createEffect(() => this.dataPersistence.pessimisticUpdate(UnitsActionTypes.CreateUnit, {
    run: (action: CreateUnit) => {
      return this.unitService.add(action.payload).pipe(mergeMap(data => [new UnitCreated(data)]));
    },
    onError: (action: CreateUnit, error) => {
      console.error('Error', error);
      return new UnitOfMeasureAndMetadataError({ id: undefined, message: error.error, type: 'create' });
    }
  }));

  editUnit$ = createEffect(() => this.dataPersistence.pessimisticUpdate(UnitsActionTypes.UnitEdit, {
    run: (action: UnitEdit) => {
      return this.unitService.update<UnitDto>(action.payload.id, action.patch).pipe(
        mergeMap(data => {
          return [new UnitEdited(data)];
        })
      );
    },
    onError: (action: UnitEdit, error) => {
      console.error('Error', error);
      return new UnitOfMeasureAndMetadataError({ id: action.payload.id, message: error.error, type: 'edit' });
    }
  }));

  deleteUnit$ = createEffect(() => this.dataPersistence.pessimisticUpdate(UnitsActionTypes.DeleteUnit, {
    run: (action: DeleteUnit) => {
      return this.unitService.delete(action.payload).pipe(
        mergeMap(data => {
          return [new UnitDeleted(action.payload)];
        })
      );
    },
    onError: (action: DeleteUnit, error) => {
      console.error('Error', error);
      return new UnitOfMeasureAndMetadataError({ id: action.payload, message: error.error, type: 'delete' });
    }
  }));

  restoreUnit$ = createEffect(() => this.dataPersistence.fetch(UnitsActionTypes.RestoreUnit, {
    run: (action: RestoreUnit) => {
      return this.unitService.restore<UnitDto>(action.payload).pipe(mergeMap(data => [new UnitRestored(data)]));
    },
    onError: (action: RestoreUnit, error) => {
      console.error('Error', error);
      return new UnitOfMeasureAndMetadataError({ id: action.payload, message: error.error, type: 'restore' });
    }
  }));

  constructor(private unitService: UnitService, private dataPersistence: DataPersistence<UnitsPartialState>) {}
}
