import { UnitDto, UnitTypeDto } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitSystemDto } from './unitsystem';

export class UnitOfMeasureAndMetadata {
  uom: UnitDto[];
  unitType: UnitTypeDto[];
  unitSystem: UnitSystemDto[];
}
