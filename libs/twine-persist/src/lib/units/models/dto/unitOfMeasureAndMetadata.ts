import { UnitDto } from './unit-dto';
import { UnitTypeDto } from './unittype';
import { UnitSystemDto } from './unitsystem';

export class UnitOfMeasureAndMetadata {
  uom: UnitDto[];
  unitType: UnitTypeDto[];
  unitSystem: UnitSystemDto[];
}
