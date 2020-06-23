import { Action } from '@ngrx/store';
import { JsonPatch } from '../../CrudService';
import { UnitDto } from '../../units/models/dto/unit-dto';
import { UnitSystemDto } from '../../units/models/dto/unitsystem';
import { UnitTypeDto } from '../../units/models/dto/unittype';
import { UnitOfMeasureAndMetadata } from '../../units/models/dto/unitOfMeasureAndMetadata';

export enum UnitsActionTypes {
  // LoadUnits = '[Units] Load Units',
  // UnitsLoaded = '[Units] Units Loaded',
  // UnitsError = '[Units] Units Error',
  LoadUnitOfMeasureAndMetadata = '[Units] Load Unit of measure and Meta data',
  UnitOfMeasureAndMetadataLoaded = '[Units] Unit of measure and Meta data Loaded',
  UnitOfMeasureAndMetadataError = '[Units] Unit of measure and Meta data Error',
  CreateUnit = '[Units] Units Create',
  UnitCreated = '[Units] Units Created',
  UnitEdit = '[Units] Units Edit',
  UnitEdited = '[Units] Units Edited',
  DeleteUnit = '[Units] Delete Unit',
  UnitDeleted = '[Units] Unit Deleted',
  RestoreUnit = '[Units] Unit Restore',
  UnitRestored = '[Units] Unit Restored',
  ClearCreatedUnit = '[Units] Clear Created Unit',
  ClearUpdatedUnit = '[Units] Clear Updated Unit',
  ClearUnits = '[Units] Clear Units',
  ClearUnitsError = '[Units] Clear Units Error',
  ClearDeletedUnit = '[Units] Clear Deleted Unit',
  ClearRestoredUnit = '[Units] Clear Restored Unit',

  LoadUnitSystems = '[Units] Load Unit Systems',
  UnitSystemsLoaded = '[Units] Unit Systems Loaded',
  UnitSystemsLoadError = '[Units] Unit Systems Load Error',
  ClearUnitSystems = '[Units] Clear Unit Systems',

  LoadUnitTypes = '[Units] Load Unit Types',
  UnitTypesLoaded = '[Units] Unit Types Loaded',
  UnitTypesLoadError = '[Units] Unit Types Load Error',
  ClearUnitTypes = '[Units] Clear Unit Types'
}

// export class LoadUnits implements Action {
//   readonly type = UnitsActionTypes.LoadUnits;
// }

// export class UnitsError implements Action {
//   readonly type = UnitsActionTypes.UnitsError;
//   constructor(public payload: { id: string; message: string; type: string }) {}
// }

// export class UnitsLoaded implements Action {
//   readonly type = UnitsActionTypes.UnitsLoaded;
//   constructor(public payload: UnitDto[]) {}
// }

// Load Unit of measure and Meta data
export class LoadUnitOfMeasureAndMetadata implements Action {
  readonly type = UnitsActionTypes.LoadUnitOfMeasureAndMetadata;
}

export class UnitOfMeasureAndMetadataError implements Action {
  readonly type = UnitsActionTypes.UnitOfMeasureAndMetadataError;
  constructor(public payload: { id: string; message: string; type: string }) {}
}

export class UnitOfMeasureAndMetadataLoaded implements Action {
  readonly type = UnitsActionTypes.UnitOfMeasureAndMetadataLoaded;
  constructor(public payload: UnitOfMeasureAndMetadata) {}
}

//Create Units
export class CreateUnit implements Action {
  readonly type = UnitsActionTypes.CreateUnit;
  constructor(public payload: UnitDto) {}
}

export class UnitCreated implements Action {
  readonly type = UnitsActionTypes.UnitCreated;
  constructor(public payload: UnitDto) {}
}

//Edit Units
export class UnitEdit implements Action {
  readonly type = UnitsActionTypes.UnitEdit;
  constructor(public payload: UnitDto, public patch: JsonPatch) {}
}

export class UnitEdited implements Action {
  readonly type = UnitsActionTypes.UnitEdited;
  constructor(public payload: UnitDto) {}
}

export class DeleteUnit implements Action {
  readonly type = UnitsActionTypes.DeleteUnit;
  constructor(public payload: string) {}
}

export class UnitDeleted implements Action {
  readonly type = UnitsActionTypes.UnitDeleted;
  constructor(public payload: string) {}
}

export class RestoreUnit implements Action {
  readonly type = UnitsActionTypes.RestoreUnit;
  constructor(public payload: string) {}
}

export class UnitRestored implements Action {
  readonly type = UnitsActionTypes.UnitRestored;
  constructor(public payload: UnitDto) {}
}

export class ClearUnits implements Action {
  readonly type = UnitsActionTypes.ClearUnits;
}

export class ClearUnitsError implements Action {
  readonly type = UnitsActionTypes.ClearUnitsError;
}

export class ClearDeletedUnit implements Action {
  readonly type = UnitsActionTypes.ClearDeletedUnit;
}

export class ClearCreatedUnit implements Action {
  readonly type = UnitsActionTypes.ClearCreatedUnit;
}

export class ClearUpdatedUnit implements Action {
  readonly type = UnitsActionTypes.ClearUpdatedUnit;
}
export class ClearRestoredUnit implements Action {
  readonly type = UnitsActionTypes.ClearRestoredUnit;
}

// Unit systems
// export class LoadUnitSystems implements Action {
//   readonly type = UnitsActionTypes.LoadUnitSystems;
// }

// export class UnitSystemsLoadError implements Action {
//   readonly type = UnitsActionTypes.UnitSystemsLoadError;
//   constructor(public payload: any) {}
// }

// export class UnitSystemsLoaded implements Action {
//   readonly type = UnitsActionTypes.UnitSystemsLoaded;
//   constructor(public payload: UnitSystemDto[]) {}
// }

export class ClearUnitSystems implements Action {
  readonly type = UnitsActionTypes.ClearUnitSystems;
}

// Unit types
// export class LoadUnitTypes implements Action {
//   readonly type = UnitsActionTypes.LoadUnitTypes;
// }

// export class UnitTypesLoadError implements Action {
//   readonly type = UnitsActionTypes.UnitTypesLoadError;
//   constructor(public payload: any) {}
// }

// export class UnitTypesLoaded implements Action {
//   readonly type = UnitsActionTypes.UnitTypesLoaded;
//   constructor(public payload: UnitTypeDto[]) {}
// }

export class ClearUnitTypes implements Action {
  readonly type = UnitsActionTypes.ClearUnitTypes;
}

export type UnitsAction =
  // | LoadUnits
  // | UnitsLoaded
  // | UnitsError
  | CreateUnit
  | UnitCreated
  | UnitEdit
  | UnitEdited
  | DeleteUnit
  | UnitDeleted
  | RestoreUnit
  | UnitRestored
  | ClearCreatedUnit
  | ClearUpdatedUnit
  | ClearUnitsError
  | ClearDeletedUnit
  | ClearRestoredUnit
  | ClearUnits
  // | LoadUnitSystems
  // | UnitSystemsLoaded
  // | UnitSystemsLoadError
  | ClearUnitSystems
  // | LoadUnitTypes
  // | UnitTypesLoaded
  // | UnitTypesLoadError
  | ClearUnitTypes
  | LoadUnitOfMeasureAndMetadata
  | UnitOfMeasureAndMetadataLoaded
  | UnitOfMeasureAndMetadataError;

export const fromUnitsActions = {
  // LoadUnits,
  // UnitsLoaded,
  // UnitsError,
  CreateUnit,
  UnitCreated,
  UnitEdit,
  UnitEdited,
  DeleteUnit,
  UnitDeleted,
  RestoreUnit,
  UnitRestored,
  ClearCreatedUnit,
  ClearUpdatedUnit,
  ClearUnitsError,
  ClearDeletedUnit,
  ClearRestoredUnit,
  ClearUnits,
  // LoadUnitSystems,
  // UnitSystemsLoaded,
  // UnitSystemsLoadError,
  ClearUnitSystems,
  // LoadUnitTypes,
  // UnitTypesLoaded,
  // UnitTypesLoadError,
  ClearUnitTypes,
  LoadUnitOfMeasureAndMetadata,
  UnitOfMeasureAndMetadataLoaded,
  UnitOfMeasureAndMetadataError
};
