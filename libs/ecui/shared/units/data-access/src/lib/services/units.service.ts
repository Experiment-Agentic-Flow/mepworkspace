import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from '@hcworkspace/ecui/utils-common';
import { Observable } from 'rxjs';
import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';
import { UnitConfig } from '../config/unit.config';
import { UnitDto } from '../models/dto/unit-dto';

// DEV: If you change any signature of the CRUD methods, please sync it up with UnitServiceStub (in spec)
@Injectable({
  providedIn: 'root'
})
export class UnitService extends CrudService {
  constructor(http: HttpClient, @Inject(UnitConfig) public env: UnitConfig) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ URI (like http://localhost:49791).
    // units is from the prefix of controller name, UnitsController
    super(env.unitURI, 'unitofmeasures', http);
  }

  // Somehow, UnitsEffects doesn't like get<T>
  getUnits(): Observable<UnitDto[]> {
    return this.get<UnitDto[]>();
  }

  getUnitsMetaData(): Observable<UnitOfMeasureAndMetadata> {
    return this.getRequest<UnitOfMeasureAndMetadata>('UnitsMetadata');
  }

  resetKafkaListeners(): Observable<boolean> {
    const data = {};
    return this.client.post<boolean>(`${this.apiUri}/ResetKafkaListeners`, data, { headers: this.getHeaders });
  }

  getHealth(): Observable<{version: string}> {
    const data = {};
    return this.client.post<{version: string}>(`${this.apiUri}/gethealth`, data, { headers: this.getHeaders });
  }  
}
