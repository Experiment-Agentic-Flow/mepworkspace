import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from '@hcworkspace/ecui/twine-persist';
import { Observable } from 'rxjs';
import { UnitConfig } from '../config/unit.config';
import { UnitTypeDto } from '@hcworkspace/ecui/shared/units/data-access';

@Injectable({
  providedIn: 'root'
})
export class UnitTypeService extends CrudService {
  constructor(http: HttpClient, @Inject(UnitConfig) public env: UnitConfig) {
    // It's defined in twineui\src\assets\environment.*.js, w/ URI (like http://localhost:49791).
    // units is from the prefix of controller name, UnitTypesController
    super(env.unitURI, 'unittypes', http);
  }

  getUnitTypes(): Observable<UnitTypeDto[]> {
    return this.get<UnitTypeDto[]>();
  }
}
