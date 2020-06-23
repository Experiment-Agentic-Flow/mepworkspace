import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { UnitsPartialState } from './units.reducer';
import {
  // LoadUnits,
  // UnitsLoaded,
  UnitsActionTypes,
  CreateUnit,
  UnitCreated,
  UnitEdit,
  UnitEdited,
  DeleteUnit,
  UnitDeleted,
  RestoreUnit,
  UnitRestored,
 /* UnitsError,
  LoadUnitSystems,
  UnitSystemsLoaded,
  UnitSystemsLoadError,
  LoadUnitTypes,
  UnitTypesLoaded,
  UnitTypesLoadError,*/
  LoadUnitOfMeasureAndMetadata,
  UnitOfMeasureAndMetadataLoaded,
  UnitOfMeasureAndMetadataError
} from './units.actions';
import { map, mergeMap } from 'rxjs/operators';
import { UnitService } from '../../units/service/units.service';
import { UnitSystemService } from '../../units/service/unitsystem.service';
import { UnitTypeService } from '../../units/service/unittype.service';
import { UnitDto } from '../../units/models/dto/unit-dto';

@Injectable()
export class UnitsEffects {
  // @Effect() loadUnits$ = this.dataPersistence.fetch(UnitsActionTypes.LoadUnits, {
  //   run: (action: LoadUnits, state: UnitsPartialState) => {
  //     // Your custom REST 'load' logic goes here. For now just return an empty list...
  //     return this.unitService.getUnits().pipe(
  //       map(data => {
  //         return new UnitsLoaded(data);
  //       })
  //     );
  //   },

  //   onError: (action: LoadUnits, error) => {
  //     console.error('Error', error);
  //     return new UnitsError({ id: undefined, message: error.error, type: 'load' });
  //   }
  // });

  @Effect() loadUnitOfMeasureAndMetadata$ = this.dataPersistence.fetch(UnitsActionTypes.LoadUnitOfMeasureAndMetadata, {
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
  });

  @Effect()
  createUnit$ = this.dataPersistence.pessimisticUpdate(UnitsActionTypes.CreateUnit, {
    run: (action: CreateUnit) => {
      return this.unitService.add(action.payload).pipe(mergeMap(data => [new UnitCreated(data)]));
    },
    onError: (action: CreateUnit, error) => {
      console.error('Error', error);
      return new UnitOfMeasureAndMetadataError({ id: undefined, message: error.error, type: 'create' });
    }
  });

  @Effect()
  editUnit$ = this.dataPersistence.pessimisticUpdate(UnitsActionTypes.UnitEdit, {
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
  });

  @Effect()
  deleteUnit$ = this.dataPersistence.pessimisticUpdate(UnitsActionTypes.DeleteUnit, {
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
  });

  @Effect()
  restoreUnit$ = this.dataPersistence.fetch(UnitsActionTypes.RestoreUnit, {
    run: (action: RestoreUnit) => {
      return this.unitService.restore<UnitDto>(action.payload).pipe(mergeMap(data => [new UnitRestored(data)]));
    },
    onError: (action: RestoreUnit, error) => {
      console.error('Error', error);
      return new UnitOfMeasureAndMetadataError({ id: action.payload, message: error.error, type: 'restore' });
    }
  });

  // @Effect() loadUnitSystems$ = this.dataPersistence.fetch(UnitsActionTypes.LoadUnitSystems, {
  //   run: (action: LoadUnitSystems, state: UnitsPartialState) => {
  //     return this.unitSystemService.getUnitSystems().pipe(
  //       map(data => {
  //         return new UnitSystemsLoaded(data);
  //       })
  //     );
  //   },

  //   onError: (action: LoadUnitSystems, error) => {
  //     console.error('Error', error);
  //     return new UnitSystemsLoadError(error);
  //   }
  // });

  // @Effect() loadUnitTypes$ = this.dataPersistence.fetch(UnitsActionTypes.LoadUnitTypes, {
  //   run: (action: LoadUnitTypes, state: UnitsPartialState) => {
  //     return this.unitTypeService.getUnitTypes().pipe(
  //       map(data => {
  //         // TODO: Remove custom unit type when not necessary in future.
  //         const customTypeString = 'custom';
  //         return new UnitTypesLoaded(
  //           data.filter(d => d.typeName.toLocaleLowerCase() !== customTypeString.toLocaleLowerCase())
  //         );
  //       })
  //     );
  //   },

  //   onError: (action: LoadUnitTypes, error) => {
  //     console.error('Error', error);
  //     return new UnitTypesLoadError(error);
  //   }
  // });

  constructor(
    private actions$: Actions,
    private unitService: UnitService,
    private unitSystemService: UnitSystemService,
    private unitTypeService: UnitTypeService,
    private dataPersistence: DataPersistence<UnitsPartialState>
  ) {}
}
