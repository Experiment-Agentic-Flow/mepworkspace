import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TwinePersistConfig } from '@hcworkspace/twine-persist';
import { CrudService } from '../../CrudService';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { Observable } from 'rxjs';
import { UnitSystemDto } from 'libs/twine-persist/src/lib/units/models/dto/unitsystem';

@Injectable({
  providedIn: 'root'
})
export class UnitSystemService extends CrudService {
  constructor(http: HttpClient, @Inject(TwinePersistConfigService) public env: TwinePersistConfig) {
    // It's defined in twineui\src\assets\environment.*.js, w/ URI (like http://localhost:49791).
    // units is from the prefix of controller name, UnitSystemsController
    super(env.unitURI, 'unitsystems', http);
  }

  getUnitSystems(): Observable<UnitSystemDto[]> {
    return this.get<UnitSystemDto[]>();
  }
}
