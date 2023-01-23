import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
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

  updateRateTableDb<LabEqDbDto>(db: LabEqDbDto): Observable<LabEqDbDto> {
    return this.httpClient
      .put<LabEqDbDto>(this.baseUrl, db, this.requestOptions);
  }

  deleteRateTableDb(dbId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.baseUrl + '/' + dbId, this.requestOptions);
  }
}

export class DatabaseServiceStub {
  static provide() { return { provide: DatabaseService, useFactory: () => new DatabaseServiceStub() } }

  getRateTableDbs() { return of([]); }
}
