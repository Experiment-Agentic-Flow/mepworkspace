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
    const obs: Observable<CostTypeDto> = this.postRequest<CostTypeDto>(requestTarget, undefined);
    return obs.pipe(tap(data => {/* console.log('duplicateCostType: ' + JSON.stringify(data)) */}));
  }

  //Revert exisitng Cost Type when in use
  getExisitingCostTypeData(newCostTypeText: string, currentTypeId?: string): Observable<CostTypeDto> {
    if (currentTypeId == undefined || null) {
      return this.getRequest(`ValidateCostTypeChange/${newCostTypeText}`);
    } else if (currentTypeId !== undefined) {
      return this.getRequest(`ValidateCostTypeChange/${newCostTypeText}/${currentTypeId}`);
    }
  }

  //Hard delete current CT when reverting existing CT 
  hardDeleteCostType(id: string): Observable<CostTypeDto> {
    const requestTarget = `${id}/hard`;
    return this.deleteRequest(requestTarget);
  }
}
