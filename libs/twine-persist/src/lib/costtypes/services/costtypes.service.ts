import { Injectable, Inject } from '@angular/core';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { Observable } from 'rxjs';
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

  getAllCostTypes(): Observable<CostTypeDto[]> {
    return this.get<CostTypeDto[]>();
  }

  //Duplicate
  duplicateCostType(id: string): Observable<CostTypeDto> {
    const requestTarget = `${id}/duplicate`;
    return this.postRequest<CostTypeDto>(requestTarget, undefined);;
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
