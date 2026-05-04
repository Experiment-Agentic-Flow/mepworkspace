import { CrudServiceStub } from '@hcworkspace/ecui/utils-common';
import { of } from 'rxjs';
import { CosttypeService } from './costtypes.service';


export class CostTypeServiceStub extends CrudServiceStub {
  static provide() {
    return { provide: CosttypeService, useFactory: () => new CostTypeServiceStub() };
  }

  getAllCostTypes() {
    return of([]);
  }
  duplicateCostType(id: string) {
    return of(undefined);
  }
  getExisitingCostTypeData(newCostTypeText: string, currentTypeId?: string) {
    return of(undefined);
  }
  hardDeleteCostType(id: string) {
    return of(undefined);
  }
}
