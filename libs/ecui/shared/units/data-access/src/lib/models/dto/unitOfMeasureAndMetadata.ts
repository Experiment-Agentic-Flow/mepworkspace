import { UnitDto } from './unit-dto';
import { UnitSystemDto } from './unitsystem';
import { UnitTypeDto } from './unittype';

export class UnitOfMeasureAndMetadata {
  uom: UnitDto[];
  unitType: UnitTypeDto[];
  unitSystem: UnitSystemDto[];
}
