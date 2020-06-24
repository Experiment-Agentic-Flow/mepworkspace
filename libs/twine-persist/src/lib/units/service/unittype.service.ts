import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TwinePersistConfig } from '@hcworkspace/twine-persist';
import { CrudService } from '../../CrudService';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { Observable } from 'rxjs';
import { UnitTypeDto } from 'libs/twine-persist/src/lib/units/models/dto/unittype';

@Injectable({
  providedIn: 'root'
})
export class UnitTypeService extends CrudService {
  constructor(http: HttpClient, @Inject(TwinePersistConfigService) public env: TwinePersistConfig) {
    // It's defined in twineui\src\assets\environment.*.js, w/ URI (like http://localhost:49791).
    // units is from the prefix of controller name, UnitTypesController
    super(env.unitURI, 'unittypes', http);
  }

  getUnitTypes(): Observable<UnitTypeDto[]> {
    return this.get<UnitTypeDto[]>();
  }
}
