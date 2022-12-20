import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { LabEqRateTableDto } from '../models/dto/labeqratetabledto';

@Injectable({
  providedIn: 'root'
})
export class RatetableService {
  private requestOptions = { headers: {} };
  private baseUrl = this.config.laborEquipDatabasesURI + '/ratetable';

  constructor(private httpClient: HttpClient, private config: LaborEquipDatabasesConfig) { }

  getDbRatetables(databaseId: string): Observable<LabEqRateTableDto[]> {
    return this.httpClient.get<LabEqRateTableDto[]>(this.baseUrl + '/getByDbId/' + databaseId);
  }
  createRatetable(ratetable: LabEqRateTableDto): Observable<LabEqRateTableDto> {
    return this.httpClient.post<LabEqRateTableDto>(this.baseUrl, ratetable);
  }
  updateRatetable<LabEqRateTableDto>(ratetable: LabEqRateTableDto): Observable<LabEqRateTableDto> {
    return this.httpClient
      .put<LabEqRateTableDto>(this.baseUrl, ratetable);
  }
  deleteRatetable(ratetableId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.baseUrl + '/' + ratetableId, this.requestOptions);
  }
}
