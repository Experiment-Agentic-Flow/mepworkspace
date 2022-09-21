import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from '@hcworkspace/ecui/twine-persist';
import { Observable } from 'rxjs';
import { UnitSystemDto } from '../models/dto/unitsystem';
import { UnitConfig } from '../config/unit.config';

@Injectable({
  providedIn: 'root'
})
export class UnitSystemService extends CrudService {
  constructor(http: HttpClient, @Inject(UnitConfig) public env: UnitConfig) {
    // It's defined in twineui\src\assets\environment.*.js, w/ URI (like http://localhost:49791).
    // units is from the prefix of controller name, UnitSystemsController
    super(env.unitURI, 'unitsystems', http);
  }

  getUnitSystems(): Observable<UnitSystemDto[]> {
    return this.get<UnitSystemDto[]>();
  }
}
