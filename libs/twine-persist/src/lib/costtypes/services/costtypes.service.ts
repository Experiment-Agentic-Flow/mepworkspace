import { Injectable } from '@angular/core';
import { CostTypeDto } from '../models/costtypes';
import { Observable, of } from 'rxjs';
import { CostType } from '../../+state/costtypes/costtypes.reducer';

@Injectable({
  providedIn: 'root'
})
export class CosttypeService {
  costtypes=[];
  CosttypesLoaded() {
    throw new Error("Method not implemented.");
  }

  constructor() { }

  getAllCosttypes(): Observable<CostTypeDto[]> {
    return of(this.getMockCosttypes());
  }

  private getMockCosttypes() {
    const costtypes: Array<CostTypeDto> = [
      {
        id: 'id1',
        name: 'Labor',
        type: 'Labor',
        datemodified: new Date()
      },
      {
        id: 'id2',
        name: 'Material',
        type: 'Material',
        datemodified: new Date()
      },
      {
        id: 'id3',
        name: 'SubContractor',
        type: 'SubContractor',
        datemodified: new Date()
      },
      {
        id: 'id4',
        name: 'Equipment',
        type: 'Equipment',
        datemodified: new Date()
      },
      {
        id: 'id5',
        name: 'Other',
        type: 'Other',
        datemodified: new Date()
      }
    ];
    return costtypes;
  }

 public createCostType(costType:CostTypeDto):Observable<CostTypeDto>{
  this.costtypes.push(costType);
   console.log(costType)
   return of(costType)
 }

 public editCostType(costType:CostTypeDto):Observable<CostTypeDto>{
  this.costtypes.push(costType);
   console.log(costType)
   return of(costType)
 }

}