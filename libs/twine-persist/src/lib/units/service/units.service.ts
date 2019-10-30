import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TwinePersistConfig } from '@hcworkspace/twine-persist';
import { CrudService } from '../../CrudService';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { Observable } from 'rxjs';
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';

@Injectable({
  providedIn: 'root'
})
export class UnitService extends CrudService {
  constructor(http: HttpClient, @Inject(TwinePersistConfigService) public env: TwinePersistConfig) {
    // It's defined in twineui\src\assets\environment.*.js, w/ URI (like http://localhost:49791).
    // units is from the prefix of controller name, UnitsController
    super(env.unitURI, 'unitofmeasures', http);
  }

  // Somehow, UnitsEffects doesn't like get<T>
  getUnits(): Observable<UnitDto[]> {
    return this.get<UnitDto[]>();
  }

  getOppositeUnitSystemUnits(unitSystemId: string, unitTypeId: string): Observable<UnitDto[]> {
    return this.getRequest(`GetOppositeUnitSystemUnits/${unitSystemId}/${unitTypeId}`);
  }

  getUnitsByUnitTypeAndSystem(unitSystemId: string, unitTypeId: string): Observable<UnitDto[]> {
    return this.getRequest(`GetUnitsByUnitTypeAndSystem/${unitSystemId}/${unitTypeId}`);
  }
}
