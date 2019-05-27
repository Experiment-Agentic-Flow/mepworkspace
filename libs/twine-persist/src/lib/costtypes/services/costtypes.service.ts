import { Injectable, Inject } from '@angular/core';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { Observable, of } from 'rxjs';
import { Guid } from 'guid-typescript';
import { HttpClient } from '@angular/common/http';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '@hcworkspace/twine-persist';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { CostTypeDto } from '../../../../../../apps/twineui/src/app/dto/costtype';
import { CrudService } from '../../CrudService';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class CosttypeService extends CrudService {
  costtypes: Array<CostTypeDto> = [];

  constructor(http: HttpClient, @Inject(TwinePersistConfigService) public env: TwinePersistConfig) {
    super(env.costLibraryURI, "costtypes", http);
  }

   // Cost Types specific ops
   createCostType(costType: CostTypeDto): Observable<CostTypeDto> {
     debugger;
      return this.postRequest<CostTypeDto>("", costType)
      .pipe(tap(data => console.log('createCostType: ' + JSON.stringify(data))));
  }

  // May not need these if using super's
   //TODO: Rename getCostTypes
  getAllCosttypes(): Observable<CostTypeDto[]> {
    debugger;
    return this.get<CostTypeDto[]>();
  }

   //Duplicate
  duplicateCostType(costType: CostTypeDto): Observable<CostTypeDto> {
    return this.postRequest<CostTypeDto>("duplicate", costType)
    .pipe(tap(data => console.log('duplicateCostType: ' + JSON.stringify(data))));
  }

  // getAllCosttypes(): Observable<CostTypeDto[]> {
  //   return of(this.getMockCosttypes());
  // }

  // private getMockCosttypes() {
  //   if (this.costtypes.length <= 0) {
  //     //Default Cost Types
  //     let labor: CostTypeDto = {
  //       id: Guid.create().toString(),
  //       name: 'Labor',
  //       type: 'Labor',
  //       datemodified: new Date(),
  //       isNewCostCategory: false,
  //       order: CostCategoryTypeFlags.Labor
  //     };
  //     let equipment: CostTypeDto = {
  //       id: Guid.create().toString(),
  //       name: 'Equipment',
  //       type: 'Equipment',
  //       datemodified: new Date(),
  //       isNewCostCategory: false,
  //       order: CostCategoryTypeFlags.Equipment
  //     };
  //     let material: CostTypeDto = {
  //       id: Guid.create().toString(),
  //       name: 'Material',
  //       type: 'Material',
  //       datemodified: new Date(),
  //       isNewCostCategory: false,
  //       order: CostCategoryTypeFlags.Material
  //     };
  //     let subContractor: CostTypeDto = {
  //       id: Guid.create().toString(),
  //       name: 'Subcontractor',
  //       type: 'Subcontractor',
  //       datemodified: new Date(),
  //       isNewCostCategory: false,
  //       order: CostCategoryTypeFlags.Subcontractor
  //     };
  //     let other: CostTypeDto = {
  //       id: Guid.create().toString(),
  //       name: 'Other',
  //       type: 'Other',
  //       datemodified: new Date(),
  //       isNewCostCategory: false,
  //       order: CostCategoryTypeFlags.Other
  //     };
  //     this.costtypes.push(labor);
  //     this.costtypes.push(equipment);
  //     this.costtypes.push(material);
  //     this.costtypes.push(subContractor);
  //     this.costtypes.push(other);
  //   }
  //   return this.costtypes;
  // }

  // //Create
  // createCostType(costType: CostTypeDto): Observable<CostTypeDto> {
  //   return of(this.createMockCostType(costType));
  // }

  // public createMockCostType(costType: CostTypeDto) {
  //   var indexOfExistingOne = this.costtypes.findIndex(x => x.id === costType.id);
  //   if (indexOfExistingOne >= 0) {
  //     this.editCostType(costType.id, costType);
  //   } else {
  //     this.costtypes.push(costType);
  //   }
  //   return costType;
  // }

  // //Update
  // public editCostType(id: string, costType: CostTypeDto): Observable<CostTypeDto> {
  //   var costTypeData = this.costtypes.findIndex(x => x.id === id);
  //   if (costTypeData >= 0) {
  //     this.costtypes[costTypeData] = costType;
  //   }
  //   return of(costType);
  // }

  // //Delete
  // deleteCostType(costTypeId: string): Observable<boolean> {
  //   let index = this.costtypes.findIndex(d => d.id === costTypeId);
  //   this.costtypes.splice(index, 1);
  //   return of(true);
  // }

  // //Duplicate
  // duplicateCostType(costType: CostTypeDto): Observable<CostTypeDto> {
  //   return of(this.dupliccateMockCostType(costType));
  // }

  // public dupliccateMockCostType(costType: CostTypeDto) {
  //   this.costtypes.push(costType);
  //   return costType;
  // }
}
