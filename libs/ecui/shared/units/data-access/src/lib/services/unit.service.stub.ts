import { CrudServiceStub } from '@hcworkspace/ecui/utils-common';
import { of } from 'rxjs';
import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';
import { UnitService } from './units.service';

// Or put it in module.spec.ts like we did for shared-projects-feature'

export class UnitServiceStub extends CrudServiceStub {
  static provide() { return { provide: UnitService, useFactory: () => new UnitServiceStub() }; }

  getUnits() { return of([]); }
  resetKafkaListeners() { return of(true); }
  getHealth() { return of({ version: "0.0" }); }
  getUnitsMetaData() {
    // TODO: Return default of undefined
    const data = new UnitOfMeasureAndMetadata();
    data.uom = [];
    data.unitType = [];
    data.unitSystem = [];
    return of(data);
  }
}
