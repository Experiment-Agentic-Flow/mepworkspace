import { CrudServiceStub } from '@hcworkspace/ecui/utils-common';
import { of } from 'rxjs';
import { KeyQuantityTypeService } from './keyquantitytype.service';


export class KeyQuantityTypeServiceStub extends CrudServiceStub {
  static provide() {
    return { provide: KeyQuantityTypeService, useFactory: () => new KeyQuantityTypeServiceStub() };
  }

  getAllKeyQuantityTypes() {
    return of([]);
  }
  hardDeleteKeyQuantityType(id: string) {
    return of(undefined);
  }
}
