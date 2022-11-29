import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { JsonPatch } from 'libs/ecui/twine-persist/src/lib/CrudService';
import { Observable } from 'rxjs';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { LabEqDbDto } from '../models/dto/labeqdbdto';

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {
  private requestOptions = { headers: {} };
  private baseUrl = this.config.laborEquipDatabasesURI + '/db';
  
  constructor(
    private httpClient: HttpClient,
    private config: LaborEquipDatabasesConfig
  ) { }

  getRateTableDbs(): Observable<LabEqDbDto[]> {
    return this.httpClient
      .get<LabEqDbDto[]>(this.baseUrl);
  }

  createRateTableDb(db: LabEqDbDto): Observable<LabEqDbDto> {
    return this.httpClient
      .post<LabEqDbDto>(this.baseUrl, db, this.requestOptions);
  }

  updateRateTableDb<LabEqDbDto>(id: string, patch: JsonPatch): Observable<LabEqDbDto> {
    return this.httpClient
      .patch<LabEqDbDto>(this.baseUrl, patch.items);
  }

  deleteRateTableDb(dbId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.baseUrl + '/' + dbId, this.requestOptions);
  }
}
