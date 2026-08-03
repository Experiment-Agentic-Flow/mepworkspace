import { of } from 'rxjs';
import { KeyQuantityTypeDto } from '../models/dto/keyquantitytype';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { KeyQuantityTypeService } from './keyquantitytype.service';

export class KeyQuantityTypeServiceStub {
  static provide() {
    return { provide: KeyQuantityTypeService, useFactory: () => new KeyQuantityTypeServiceStub() };
  }

  getAllKeyQuantityTypes() {
    return of([]);
  }
  add(value: KeyQuantityTypeDto) {
    return of(value);
  }
  update(id: string, patch: JsonPatch) {
    return of({ id } as KeyQuantityTypeDto);
  }
  delete(id: string) {
    return of(true);
  }
  hardDeleteKeyQuantityType(id: string) {
    return of(undefined);
  }
}
