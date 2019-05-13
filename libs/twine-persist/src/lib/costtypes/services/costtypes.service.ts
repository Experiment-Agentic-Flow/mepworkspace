import { Injectable } from '@angular/core';
import { CostTypeDto, CostCategoryTypeFlags } from '../models/costtypes';
import { Observable, of } from 'rxjs';
import { Guid } from 'guid-typescript';

@Injectable({
  providedIn: 'root'
})
export class CosttypeService {
  costtypes: Array<CostTypeDto> = [];

  constructor() { }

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
        isNewCostCategory: false,
        order: CostCategoryTypeFlags.Labor
      };
      let equipment: CostTypeDto = {
        id: Guid.create().toString(),
        name: 'Equipment',
        type: 'Equipment',
        datemodified: new Date(),
        isNewCostCategory: false,
        order: CostCategoryTypeFlags.Equipment
      };
      let material: CostTypeDto = {
        id: Guid.create().toString(),
        name: 'Material',
        type: 'Material',
        datemodified: new Date(),
        isNewCostCategory: false,
        order: CostCategoryTypeFlags.Material
      };
      let subContractor: CostTypeDto = {
        id: Guid.create().toString(),
        name: 'Subcontractor',
        type: 'Subcontractor',
        datemodified: new Date(),
        isNewCostCategory: false,
        order: CostCategoryTypeFlags.Subcontractor
      };
      let other: CostTypeDto = {
        id: Guid.create().toString(),
        name: 'Other',
        type: 'Other',
        datemodified: new Date(),
        isNewCostCategory: false,
        order: CostCategoryTypeFlags.Other
      };
      this.costtypes.push(labor);
      this.costtypes.push(equipment);
      this.costtypes.push(material);
      this.costtypes.push(subContractor);
      this.costtypes.push(other);
    }
    return this.costtypes;
  }

  //Create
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
    return costType;
  }

  //Update
  public editCostType(id: string, costType: CostTypeDto): Observable<CostTypeDto> {
    var costTypeData = this.costtypes.findIndex(x => x.id === id);
    if (costTypeData >= 0) {
      this.costtypes[costTypeData] = costType;
    }
    return of(costType);
  }

  //Delete
  deleteCostType(costTypeId: string): Observable<boolean> {
    let index = this.costtypes.findIndex(d => d.id === costTypeId);
    this.costtypes.splice(index, 1);
    return of(true);
  }

  //Duplicate
  duplicateCostType(costType: CostTypeDto): Observable<CostTypeDto> {
    return of(this.dupliccateMockCostType(costType));
  }

  public dupliccateMockCostType(costType: CostTypeDto) {

    var indexOfExistingOne = this.costtypes.findIndex(x => x.id === costType.id);
    if (indexOfExistingOne) {
      let index = this.costtypes.findIndex(x => x.id === costType.id);
      costType.id = Guid.create().toString();
      this.costtypes[index].id = costType.id;
      costType.datemodified = new Date();
      this.costtypes.push(costType);
    }
    return costType;
  }
}
