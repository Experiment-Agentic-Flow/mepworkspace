import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { LabEqBlendedRateTableDto } from '../models/dto/labeqblendedratetabledto';


@Injectable({
  providedIn: 'root'
})
export class BlendedRateTableService {

  private requestOptions = { headers: {} };
  private baseUrl = this.config.laborEquipDatabasesURI + '/blendedratetable';

  constructor(private httpClient: HttpClient, private config: LaborEquipDatabasesConfig) { }

  getAllBlendedRateTables(): Observable<LabEqBlendedRateTableDto[]> {
    return this.httpClient.get<LabEqBlendedRateTableDto[]>(this.baseUrl);
  }

  getDbBlendedRateTables(databaseId: string): Observable<LabEqBlendedRateTableDto[]> {
    return this.httpClient.get<LabEqBlendedRateTableDto[]>(this.baseUrl + '/GetByDbId/' + databaseId);
  }

  createBlendRateTable(blendedRateTable: LabEqBlendedRateTableDto): Observable<LabEqBlendedRateTableDto> {
    return this.httpClient.post<LabEqBlendedRateTableDto>(this.baseUrl, blendedRateTable, this.requestOptions);
  }

  updateBlendedRateTable<LabEqBlendedRateTableDto>(blendedRateTable: LabEqBlendedRateTableDto): Observable<LabEqBlendedRateTableDto> {
    return this.httpClient.put<LabEqBlendedRateTableDto>(this.baseUrl, blendedRateTable);
  }

  deleteBlendedRateTable(blendedRateTableID: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.baseUrl + '/' + blendedRateTableID, this.requestOptions);
  }

}

export class BlendedRateTableServiceStub {
  static provide() { return { provide: BlendedRateTableService, useFactory: () => new BlendedRateTableServiceStub() } }

  getAllBlendedRateTables() { return of([]) }
}
