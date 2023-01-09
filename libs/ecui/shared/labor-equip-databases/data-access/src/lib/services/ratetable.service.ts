import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { LabEqRateTableDto } from '../models/dto/labeqratetabledto';
import { LabEqRateTableMemberDto } from '../models/dto/labeqratetablememberdto';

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

  //Ratetable members
  getRateTableMemberById(ratetableMemberId: string): Observable<LabEqRateTableMemberDto[]> {
    return this.httpClient.get<LabEqRateTableMemberDto[]>(this.baseUrl + '/getByDbId/' + ratetableMemberId);
  }

  getRateTableMembersByTableId(ratetableId: string): Observable<LabEqRateTableMemberDto[]> {
    return this.httpClient.get<LabEqRateTableMemberDto[]>(this.baseUrl + '/rateTableMember/getByTableId/' + ratetableId);
  }

  createRatetableMember(ratetableMember: LabEqRateTableMemberDto): Observable<LabEqRateTableMemberDto> {
    return this.httpClient.post<LabEqRateTableMemberDto>(this.baseUrl+ '/rateTableMember/', ratetableMember);
  }

  updateRatetableMember<LabEqRateTableMemberDto>(ratetableMember: LabEqRateTableMemberDto): Observable<LabEqRateTableMemberDto> {
    return this.httpClient.put<LabEqRateTableMemberDto>(this.baseUrl+ '/rateTableMember/', ratetableMember);
  }

  deleteRatetableMembers(ratetableIds: string[]): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.baseUrl+ '/batchDelete/' + ratetableIds);
  }
}
