import { UnitDto } from './unit-dto';
import { UnitSystemDto } from './unit-system-dto';
import { UnitTypeDto } from './unittype';

export class UnitOfMeasureAndMetadata {
  uom: UnitDto[];
  unitType: UnitTypeDto[];
  unitSystem: UnitSystemDto[];
}
