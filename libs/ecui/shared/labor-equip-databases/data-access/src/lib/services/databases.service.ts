import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { LabEqDbDto } from '../models/dto/lab-eq-db-dto';

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {
  private requestOptions = { headers: {} };
  private baseUrl: string;

  constructor(
    private httpClient: HttpClient,
    private config: LaborEquipDatabasesConfig
  ) {
    this.baseUrl = this.config.laborEquipDatabasesURI + '/db';
  }

  getRateTableDbs(): Observable<LabEqDbDto[]> {
    return this.httpClient
      .get<LabEqDbDto[]>(this.baseUrl);
  }

  createRateTableDb(db: LabEqDbDto): Observable<LabEqDbDto> {
    return this.httpClient
      .post<LabEqDbDto>(this.baseUrl, db, this.requestOptions);
  }

  updateRateTableDb<LabEqDbDto>(db: LabEqDbDto): Observable<LabEqDbDto> {
    return this.httpClient
      .put<LabEqDbDto>(this.baseUrl, db, this.requestOptions);
  }

  deleteRateTableDb(dbId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.baseUrl + '/' + dbId, this.requestOptions);
  }
}

