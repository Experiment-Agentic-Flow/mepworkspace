import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { LabEqBlendedRateTableDto } from '../models/dto/lab-eq-blended-rate-table-dto';

@Injectable({
  providedIn: 'root',
})
export class BlendedRateTableService {
  private requestOptions = { headers: {} };
  private baseUrl: string;

  constructor(
    private httpClient: HttpClient,
    private config: LaborEquipDatabasesConfig
  ) {
    this.baseUrl = this.config.laborEquipDatabasesURI + '/blendedratetable';
  }

  getAllBlendedRateTables(): Observable<LabEqBlendedRateTableDto[]> {
    return this.httpClient.get<LabEqBlendedRateTableDto[]>(this.baseUrl);
  }

  getDbBlendedRateTables(databaseId: string): Observable<LabEqBlendedRateTableDto[]> {
    return this.httpClient.get<LabEqBlendedRateTableDto[]>(this.baseUrl + '/GetByDbId/' + databaseId);
  }

  createBlendRateTable(blendedRateTable: LabEqBlendedRateTableDto): Observable<LabEqBlendedRateTableDto> {
    return this.httpClient.post<LabEqBlendedRateTableDto>(this.baseUrl, blendedRateTable, this.requestOptions);
  }

  updateBlendedRateTable<LabEqBlendedRateTableDto>(
    blendedRateTable: LabEqBlendedRateTableDto
  ): Observable<LabEqBlendedRateTableDto> {
    return this.httpClient.put<LabEqBlendedRateTableDto>(this.baseUrl, blendedRateTable);
  }

  deleteBlendedRateTable(blendedRateTableID: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.baseUrl + '/' + blendedRateTableID, this.requestOptions);
  }
}
