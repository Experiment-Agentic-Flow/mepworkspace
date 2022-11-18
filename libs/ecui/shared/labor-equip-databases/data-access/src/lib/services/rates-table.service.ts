import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { LabEqDbDto } from '../models/dto/labeqdbdto';

@Injectable({
  providedIn: 'root'
})
export class RatesTableService {
  private requestOptions = { headers: {} };

  constructor(
    private httpClient: HttpClient,
    private config: LaborEquipDatabasesConfig
  ) { }

  getRateTableDbs(): Observable<LabEqDbDto[]> {
    return this.httpClient
      .get<LabEqDbDto[]>(this.config.laborEquipDatabasesURI + '/db');
  }

  createRateTableDb(db: LabEqDbDto): Observable<LabEqDbDto> {
    return this.httpClient
      .post<LabEqDbDto>(this.config.laborEquipDatabasesURI + '/db', db, this.requestOptions);
  }

  deleteRateTableDb(dbId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.config.laborEquipDatabasesURI + '/db/' + dbId, this.requestOptions);
  }
}
