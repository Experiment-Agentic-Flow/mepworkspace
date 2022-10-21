import { Injectable, Inject } from '@angular/core';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { CostTypeDto } from '../models/dto/costtype';
import { CrudService } from '@hcworkspace/ecui/twine-persist';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library/data-access';

// DEV: If you change any signature of the CRUD methods, please sync it up with CostTypeServiceStub (in spec)
@Injectable({
  providedIn: 'root'
})
export class CosttypeService extends CrudService {
  costtypes: Array<CostTypeDto> = [];

  constructor(http: HttpClient, @Inject(CostLibraryConfig) public env: CostLibraryConfig) {
    super(env.costLibraryURI, 'costtypes', http);
  }

  getAllCostTypes(): Observable<CostTypeDto[]> {
    return this.get<CostTypeDto[]>();
  }

  //Duplicate
  duplicateCostType(id: string): Observable<CostTypeDto> {
    const requestTarget = `${id}/duplicate`;
    return this.postRequest<CostTypeDto>(requestTarget, undefined);
  }

  //Revert exisitng Cost Type when in use
  getExisitingCostTypeData(newCostTypeText: string, currentTypeId?: string): Observable<CostTypeDto> {
    //checking not equal null default it will check undefined also
    if (currentTypeId) {
      return this.getRequest(`ValidateCostTypeChange/${newCostTypeText}/${currentTypeId}`);
    } else {
      return this.getRequest(`ValidateCostTypeChange/${newCostTypeText}`);
    }
  }

  //Hard delete current CT when reverting existing CT
  hardDeleteCostType(id: string): Observable<CostTypeDto> {
    const requestTarget = `${id}/hard`;
    return this.deleteRequest(requestTarget);
  }
}
