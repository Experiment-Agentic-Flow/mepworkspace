import { Observable, of } from 'rxjs';
import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';
import { UnitService } from './units.service';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { UnitDto } from '../models/dto/unit-dto';

export class UnitServiceStub {
  static provide() {
    return { provide: UnitService, useFactory: () => new UnitServiceStub() };
  }

  add<UnitDto>(value: UnitDto): Observable<UnitDto> {
    return of(value);
  }
  update<UnitDto>(id: string, patch: JsonPatch): Observable<UnitDto> {
    return of({ ...patch, id } as UnitDto);
  }
  delete(id: string): Observable<boolean> {
    return of(true);
  }
  restore(id: string): Observable<UnitDto> {
    return of({ id } as UnitDto);
  }
  getUnitsMetaData() {
    const data = new UnitOfMeasureAndMetadata();
    data.uom = [];
    data.unitType = [];
    data.unitSystem = [];
    return of(data);
  }
}
