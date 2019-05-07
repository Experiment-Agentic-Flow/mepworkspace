import { Injectable } from '@angular/core';
import { CostTypeDto } from '../models/costtypes';
import { Observable, of } from 'rxjs';
import { CostType } from '../../+state/costtypes/costtypes.reducer';
import { getCurrentDirectiveDef } from '@angular/core/src/render3/state';
import { Guid } from 'guid-typescript';

@Injectable({
  providedIn: 'root'
})
export class CosttypeService {
  costtypes: Array<CostTypeDto> = [];

  constructor() {}

  getAllCosttypes(): Observable<CostTypeDto[]> {
    return of(this.getMockCosttypes());
  }

  private getMockCosttypes() {
    if (this.costtypes.length <= 0) {
      //Default Cost Types
      let labor: CostTypeDto = {
        id: Guid.create().toString(),
        name: 'Labor',
        type: 'Labor',
        datemodified: new Date(),
        isNewCostCategory: false
      };
      let equipment: CostTypeDto = {
        id: Guid.create().toString(),
        name: 'Equipment',
        type: 'Equipment',
        datemodified: new Date(),
        isNewCostCategory: false
      };
      let material: CostTypeDto = {
        id: Guid.create().toString(),
        name: 'Material',
        type: 'Material',
        datemodified: new Date(),
        isNewCostCategory: false
      };
      let subContractor: CostTypeDto = {
        id: Guid.create().toString(),
        name: 'Subcontractor',
        type: 'Subcontractor',
        datemodified: new Date(),
        isNewCostCategory: false
      };
      let other: CostTypeDto = {
        id: Guid.create().toString(),
        name: 'Other',
        type: 'Other',
        datemodified: new Date(),
        isNewCostCategory: false
      };
      this.costtypes.push(labor);
      this.costtypes.push(equipment);
      this.costtypes.push(material);
      this.costtypes.push(subContractor);
      this.costtypes.push(other);
    }
    return this.costtypes;
  }

  createCostType(costType: CostTypeDto): Observable<CostTypeDto> {
    return of(this.createMockCostType(costType));
  }

  public createMockCostType(costType: CostTypeDto) {
    var indexOfExistingOne = this.costtypes.findIndex(x => x.id === costType.id);
    if (indexOfExistingOne >= 0) {
      this.editCostType(costType.id, costType);
    } else {
      this.costtypes.push(costType);
    }
    console.log(costType);
    return costType;
  }

  public editCostType(id: string, costType: CostTypeDto): Observable<CostTypeDto> {
    var costTypeData = this.costtypes.findIndex(x => x.id === id);
    if (costTypeData >= 0) {
      this.costtypes[costTypeData] = costType;
    }
    // this.costtypes.push(costType);
    console.log(costType);
    return of(costType);
  }
}
